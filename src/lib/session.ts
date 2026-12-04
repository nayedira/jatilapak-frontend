import type { AuthUser } from './api/types'

const K = {
  email: 'jl_pending_email',
  token: 'jl_token',
  refreshToken: 'jl_refresh_token',
  user: 'jl_user',
  loggedOut: 'jl_logged_out',
}

type SyncMsg =
  | { type: 'tokens'; token: string; refreshToken: string }
  | { type: 'user'; user: AuthUser }
  | { type: 'clear' }

const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('jl_auth_sync') : null

if (channel) {
  channel.onmessage = (ev: MessageEvent<SyncMsg>) => {
    const msg = ev.data
    if (!msg) return
    if (msg.type === 'tokens') {
      sessionStorage.setItem(K.token, msg.token)
      sessionStorage.setItem(K.refreshToken, msg.refreshToken)
    } else if (msg.type === 'user') {
      sessionStorage.setItem(K.user, JSON.stringify(msg.user))
    } else if (msg.type === 'clear') {
      sessionStorage.setItem(K.loggedOut, '1')
      sessionStorage.removeItem(K.token)
      sessionStorage.removeItem(K.refreshToken)
      sessionStorage.removeItem(K.user)
    }
  }
}

export const pendingEmail = {
  set: (v: string) => sessionStorage.setItem(K.email, v),
  get: () => sessionStorage.getItem(K.email),
  clear: () => sessionStorage.removeItem(K.email),
}

export const authSession = {
  save(token: string, user: AuthUser, refreshToken?: string | null) {
    sessionStorage.removeItem(K.loggedOut)
    sessionStorage.setItem(K.token, token)
    if (refreshToken !== undefined) {
      if (refreshToken) sessionStorage.setItem(K.refreshToken, refreshToken)
      else sessionStorage.removeItem(K.refreshToken)
    }
    sessionStorage.setItem(K.user, JSON.stringify(user))
  },
  updateTokens(token: string, refreshToken: string) {
    sessionStorage.setItem(K.token, token)
    sessionStorage.setItem(K.refreshToken, refreshToken)
    channel?.postMessage({ type: 'tokens', token, refreshToken } satisfies SyncMsg)
  },
  updateUser(patch: Partial<AuthUser>) {
    const current = this.user()
    if (!current) return
    const next: AuthUser = { ...current, ...patch }
    sessionStorage.setItem(K.user, JSON.stringify(next))
    channel?.postMessage({ type: 'user', user: next } satisfies SyncMsg)
  },
  token: () => sessionStorage.getItem(K.token),
  refreshToken: () => sessionStorage.getItem(K.refreshToken),
  user(): AuthUser | null {
    try {
      const raw = sessionStorage.getItem(K.user)
      return raw ? (JSON.parse(raw) as AuthUser) : null
    } catch {
      return null
    }
  },
  wasLoggedOut: () => sessionStorage.getItem(K.loggedOut) === '1',
  clear() {
    sessionStorage.setItem(K.loggedOut, '1')
    sessionStorage.removeItem(K.token)
    sessionStorage.removeItem(K.refreshToken)
    sessionStorage.removeItem(K.user)
    channel?.postMessage({ type: 'clear' } satisfies SyncMsg)
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('jl:auth-clear'))
  },
}

const T = { expires: 'jl_otp_expires', resend: 'jl_otp_resend' }

export const otpTimer = {
  // Panggil saat OTP baru dikirim (setelah register sukses atau resend sukses).
  start() {
    const now = Date.now()
    sessionStorage.setItem(T.expires, String(now + 5 * 60 * 1000)) // kedaluwarsa 5 menit
    sessionStorage.setItem(T.resend, String(now + 60 * 1000)) // kirim ulang nonaktif 60 detik
  },
  get() {
    const e = Number(sessionStorage.getItem(T.expires))
    const r = Number(sessionStorage.getItem(T.resend))
    return { expiresAt: e || null, resendAt: r || null }
  },
  setResendAt(ts: number) { sessionStorage.setItem(T.resend, String(ts)) },
  expireNow() { sessionStorage.setItem(T.expires, String(Date.now())) },
  clear() {
    sessionStorage.removeItem(T.expires)
    sessionStorage.removeItem(T.resend)
  },
}