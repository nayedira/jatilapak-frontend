import type { ApiEnvelope } from './types'
import type { RawResponse } from './client'
import { queryMockProducts, getMockProduct } from './mockProducts'
import { mockChatRoute, MOCK_POINTS } from './mockChat'
import { mockProfileRoute } from './mockProfile'
import { mockAdminRoute } from './mockAdmin'

const wait = (ms = 600) => new Promise((r) => setTimeout(r, ms))

function res(httpStatus: number, message: string, opts: { data?: unknown; code?: string; retryAfter?: number } = {}): RawResponse {
  const body: ApiEnvelope = {
    status: httpStatus < 300 ? 'Success' : 'Error',
    response_code: httpStatus,
    message,
    data: opts.data,
    code: opts.code,
  }
  return { httpStatus, body, retryAfter: opts.retryAfter }
}

type B = Record<string, string | boolean>

export async function mockRequest(method: string, path: string, raw: unknown): Promise<RawResponse> {
  await wait()
  const b = (raw ?? {}) as B
  const email = String(b.email_kampus ?? '')
  if (method === 'GET' && path === '/categories')
  return res(200, 'Daftar kategori berhasil diambil', {
    data: {
      items: [
        { nama: 'Buku', deskripsi: 'Buku kuliah, novel, dan buku pelajaran.' },
        { nama: 'Elektronik', deskripsi: 'Kalkulator, charger, dan perangkat elektronik.' },
        { nama: 'Perabot', deskripsi: 'Perlengkapan kos dan kamar.' },
        { nama: 'Pakaian', deskripsi: 'Pakaian, tas, dan sepatu.' },
        { nama: 'Makanan', deskripsi: 'Makanan dan minuman.' },
        { nama: 'Jasa', deskripsi: 'Jasa dan layanan mahasiswa.' },
        { nama: 'Alat Tulis & Praktik', deskripsi: 'Alat tulis dan perlengkapan praktikum.' },
      ],
    },
  })
  const prof = mockProfileRoute(method, path, raw)
  if (prof) return res(prof.status, prof.message, { data: prof.data, code: prof.code })
  const chat = mockChatRoute(method, path, raw)
  if (chat) return res(chat.status, chat.message, { data: chat.data, code: chat.code })
  const admin = mockAdminRoute(method, path, raw)
  if (admin) return res(admin.status, admin.message, { data: admin.data, code: admin.code })

  const detail = path.match(/^\/products\/([^/?]+)/)
  if (method === 'GET' && detail) {
    const d = getMockProduct(detail[1])
    return d ? res(200, 'OK', { data: d }) : res(404, 'Produk tidak ditemukan', { code: 'NOT_FOUND' })
  }

  if (method === 'GET' && /^\/users\/[^/]+\/reviews/.test(path))
    return res(200, 'OK', {
      data: { average_rating: 4.5, total_reviews: 7, items: [], meta: { page: 1, limit: 1, total: 7, total_page: 7 } },
    })

  if (method === 'GET' && path.startsWith('/products'))
    return res(200, 'OK', { data: queryMockProducts(path) })

  if (method === 'GET' && path === '/meeting-points')
    return res(200, 'OK', { data: { items: MOCK_POINTS } })

  switch (path) {
    case '/auth/register': {
      if (!email.endsWith('@mail.unpad.ac.id')) return res(400, 'Pendaftaran wajib email resmi Unpad', { code: 'EMAIL_DOMAIN_INVALID' })
      if (email.startsWith('duplikat@')) return res(409, 'Email sudah terdaftar', { code: 'EMAIL_TAKEN' })
      if (b.npm === '000000000000') return res(409, 'NPM sudah terdaftar', { code: 'NPM_TAKEN' })
      return res(201, 'Registrasi berhasil, cek email untuk OTP', { data: { user_id: 'mock-user-1', status: 'pending_otp' } })
    }
    case '/auth/verify-otp': {
      const otp = String(b.otp ?? '')
      if (otp === '123456') return res(200, 'Verifikasi berhasil', { data: { status: 'verified' } })
      if (otp === '000000') return res(400, 'Kode OTP kedaluwarsa', { code: 'OTP_EXPIRED' })
      if (otp === '999999') return res(429, 'Percobaan OTP habis', { code: 'OTP_ATTEMPTS_EXCEEDED' })
      return res(401, 'Kode OTP tidak cocok, silakan coba lagi', { code: 'OTP_INVALID' })
    }
    case '/auth/resend-otp': {
      if (email.startsWith('cooldown@')) return res(429, 'Tunggu sebelum kirim ulang', { code: 'RESEND_COOLDOWN', retryAfter: 60 })
      return res(200, 'Jika email terdaftar, OTP baru telah dikirim')
    }
    case '/auth/login': {
      if (email.startsWith('belum@')) return res(403, 'Akun belum diverifikasi', { code: 'NOT_VERIFIED' })
      if (email.startsWith('blokir@')) return res(403, 'Akun diblokir', { code: 'BLOCKED' })
      if (email.startsWith('salah@') || b.password !== 'password123')
        return res(401, 'Email atau kata sandi salah', { code: 'INVALID_CREDENTIALS' })
      const isAdmin = email === 'admin@mail.unpad.ac.id' || email.startsWith('admin')
      return res(200, 'Login berhasil', {
        data: {
          token: isAdmin ? 'mock-admin-token-xyz' : 'mock-token-abc',
          user: isAdmin
            ? {
                user_id: 'admin-mock-1', nama_lengkap: 'Admin Portal JatiLapak', npm: '140810240084',
                email_kampus: email, program_studi: 'Teknik Informatika', fakultas: 'FMIPA',
                role: 'admin', status_verifikasi: 'verified', tanggal_registrasi: '2026-09-13T00:00:00Z',
              }
            : {
                user_id: 'mock-user-1', nama_lengkap: 'Mahasiswa Mock', npm: '140810240001',
                email_kampus: email, program_studi: 'Teknik Informatika', fakultas: 'FMIPA',
                role: 'user', status_verifikasi: 'verified', tanggal_registrasi: '2026-11-01T00:00:00Z',
              },
        },
      })
    }
  }
  return res(404, 'Endpoint tidak ditemukan', { code: 'NOT_FOUND' })
}