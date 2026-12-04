import type { ApiEnvelope, TokenPairData } from './types'
import { mockRequest } from './mock'
import { authSession } from '../session'

const BASE_URL = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '').replace(/\/+$/, '')
const PREFIX = (import.meta.env.VITE_API_PREFIX as string | undefined) ?? '/api/v1'
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const PUBLIC_AUTH_PATHS = new Set(['/auth/login', '/auth/refresh', '/auth/logout', '/auth/register', '/auth/verify-otp', '/auth/resend-otp'])

export class ApiError extends Error {
  httpStatus: number
  code?: string
  retryAfter?: number

  constructor(httpStatus: number, message: string, opts: { code?: string; retryAfter?: number } = {}) {
    super(message)
    this.httpStatus = httpStatus
    this.code = opts.code
    this.retryAfter = opts.retryAfter
  }
}

export interface RawResponse {
  httpStatus: number
  body: ApiEnvelope | null
  retryAfter?: number
}

function handle<T>({ httpStatus, body, retryAfter }: RawResponse): T {
  const ok = httpStatus >= 200 && httpStatus < 300
  if (ok) return body?.data as T

  // `body.error` sengaja diabaikan: detail internal, tidak untuk pengguna.
  throw new ApiError(httpStatus, body?.message || 'Terjadi kesalahan. Coba lagi.', {
    code: body?.code,
    retryAfter,
  })
}

let refreshPromise: Promise<string | null> | null = null

async function performRefresh(): Promise<string | null> {
  const rt = authSession.refreshToken()
  if (!rt) return null

  let res: Response
  try {
    res = await fetch(`${BASE_URL}${PREFIX}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: rt }),
    })
  } catch {
    return null
  }

  let json: ApiEnvelope<TokenPairData> | null = null
  try { json = await res.json() } catch { /* bukan JSON */ }

  if (res.status === 409 && json?.code === 'REFRESH_RACE') {
    // Rotasi bersamaan dalam grace 20s: tunggu sejenak lalu pakai token hasil rotasi bila tersedia.
    await new Promise((r) => setTimeout(r, 250))
    const latestToken = authSession.token()
    const latestRt = authSession.refreshToken()
    if (latestToken && latestRt && latestRt !== rt) return latestToken
    return null
  }

  if (!res.ok || !json?.data?.token || !json?.data?.refresh_token) {
    if (res.status === 401 || (res.status === 403 && json?.code === 'BLOCKED')) {
      authSession.clear()
    }
    return null
  }

  authSession.updateTokens(json.data.token, json.data.refresh_token)
  return json.data.token
}

export function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

async function doFetch(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  body?: unknown,
  token?: string | null,
): Promise<RawResponse> {
  const isPublicAuth = PUBLIC_AUTH_PATHS.has(path.split('?')[0])
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (!isPublicAuth && token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(`${BASE_URL}${PREFIX}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.')
  }

  let json: ApiEnvelope | null = null
  try { json = await res.json() } catch { /* bukan JSON */ }

  const ra = Number(res.headers.get('Retry-After'))
  return { httpStatus: res.status, body: json, retryAfter: ra > 0 ? ra : undefined }
}

// `path` relatif terhadap prefix, contoh: '/auth/login'
export async function request<T>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  body?: unknown,
  token?: string | null,
): Promise<T> {
  if (USE_MOCK) return handle<T>(await mockRequest(method, path, body))

  const isPublicAuth = PUBLIC_AUTH_PATHS.has(path.split('?')[0])
  let raw = await doFetch(method, path, body, token)

  if (raw.httpStatus === 401 && !isPublicAuth && token) {
    const freshToken = await refreshAccessToken()
    if (freshToken) {
      raw = await doFetch(method, path, body, freshToken)
    } else {
      authSession.clear()
    }
  }

  return handle<T>(raw)
}

async function doFetchForm(path: string, form: FormData, token?: string | null): Promise<RawResponse> {
  let res: Response
  try {
    // Content-Type sengaja tidak diisi: browser menambahkan boundary multipart sendiri.
    res = await fetch(`${BASE_URL}${PREFIX}${path}`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    })
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.')
  }

  let json: ApiEnvelope | null = null
  try { json = await res.json() } catch { /* bukan JSON */ }
  const ra = Number(res.headers.get('Retry-After'))
  return { httpStatus: res.status, body: json, retryAfter: ra > 0 ? ra : undefined }
}

export async function requestForm<T>(path: string, form: FormData, token?: string | null): Promise<T> {
  if (USE_MOCK) {
    const file = form.get('file') as File
    const url = await new Promise<string>((resolve, reject) => {
      const r = new FileReader()
      r.onload = () => resolve(String(r.result))
      r.onerror = () => reject(new ApiError(0, 'Gagal membaca file.'))
      r.readAsDataURL(file)
    })
    return handle<T>(await mockRequest('POST', path, { url }))
  }

  let raw = await doFetchForm(path, form, token)
  if (raw.httpStatus === 401 && token) {
    const freshToken = await refreshAccessToken()
    if (freshToken) {
      raw = await doFetchForm(path, form, freshToken)
    } else {
      authSession.clear()
    }
  }

  return handle<T>(raw)
}