import { request } from './client'
import { authSession } from '../session'
import type { Condition, PageMeta, ProductPhoto } from './products'

const tok = () => authSession.token()

export type ReportTargetType = 'user' | 'product'
export type ReportReason = 'Spam' | 'Akun Fiktif' | 'Penipuan' | 'Barang Terlarang'
export type ReportStatus = 'Pending' | 'Reviewed' | 'Resolved' | 'Rejected'
export type ModerationAction = 'Delete_Listing' | 'Block_User' | 'Reject_Report'

export const REPORT_STATUSES: readonly ReportStatus[] = ['Pending', 'Reviewed', 'Resolved', 'Rejected']

export const STATUS_LABEL: Record<ReportStatus, string> = {
  Pending: 'Menunggu',
  Reviewed: 'Ditinjau',
  Resolved: 'Diselesaikan',
  Rejected: 'Ditolak',
}

export const ACTION_LABEL: Record<ModerationAction, string> = {
  Delete_Listing: 'Hapus Listing',
  Block_User: 'Blokir Akun Permanen',
  Reject_Report: 'Tolak Laporan',
}

export interface ReportPartyInfo {
  user_id: string
  nama_lengkap: string
  npm?: string
  email_kampus?: string
  fakultas?: string
  program_studi?: string
  status_verifikasi?: 'pending_otp' | 'verified' | 'blocked'
}

export interface ReportProductInfo {
  product_id: string
  judul_produk: string
  kategori?: string
  harga?: number
  status_stok?: 'Available' | 'Sold'
  deleted_at?: string | null
}

/**
 * Sesuai schema Report pada OpenAPI v1.7.0.
 * Field `reporter`, `reported_user`, `reported_product`, dan `display_code` bersifat opsional
 * (terisi di mock atau bila backend memperkaya respons; UI tetap aman jika hanya UUID).
 */
export interface AdminReport {
  report_id: string
  reporter_user_id: string
  reported_user_id?: string | null
  reported_product_id?: string | null
  target_type: ReportTargetType
  target_id: string
  alasan: ReportReason
  deskripsi_laporan: string
  bukti_foto_url?: string | null
  status_laporan: ReportStatus
  tanggal_laporan: string
  resolved_by?: string | null
  action_taken?: ModerationAction | null
  executed_at?: string | null
  // Field pengayaan opsional untuk tampilan UI
  display_code?: string
  reporter?: ReportPartyInfo | null
  reported_user?: ReportPartyInfo | null
  reported_product?: ReportProductInfo | null
}

export interface AdminReportQuery {
  status?: ReportStatus
  page?: number
  limit?: number
}

export interface AiSummaryRequest {
  target_type: ReportTargetType
  target_id: string
  limit?: number
  force?: boolean
}

export interface AiSummaryData {
  target_type?: ReportTargetType
  target_id?: string
  summary_text: string
  patterns: string[]
  recommended_actions: string[]
  generated_at: string
  model: string
  source_limit?: number
  source_report_count?: number
  cached?: boolean
  stale?: boolean
}

export interface AiSummaryListData {
  items: AiSummaryData[]
  meta: PageMeta
}

export interface TrendPoint {
  tanggal: string
  nilai: number
}

export interface AdminOverviewData {
  total_pengguna: number
  total_lapak_aktif: number
  total_laporan_aktif: number
  total_tindakan: number
  tren_pengguna_baru: TrendPoint[]
  tren_lapak_aktif: TrendPoint[]
  tren_laporan_masuk: TrendPoint[]
}

export interface AdminTransactionParty {
  user_id: string
  nama_lengkap: string
  npm: string
  fakultas: string
  program_studi: string
  email_kampus: string
}

export interface AdminTransaction {
  transaction_id: string
  product_id: string
  nama_barang: string
  kategori: string
  kondisi_barang: 'Used' | 'New'
  nominal: number
  penjual: AdminTransactionParty
  pembeli: AdminTransactionParty
  titik_cod: string
  catatan_cod?: string
  latitude: number
  longitude: number
  tanggal_selesai: string
  rating: number | null
  ulasan?: string | null
  status: 'Selesai'
}

export interface AdminTransactionSummary {
  total_selesai: number
  estimasi_gmv: number
  transaksi_bulan_ini: number
  rerata_rating: number
}

export interface AdminTransactionListData {
  summary: AdminTransactionSummary
  items: AdminTransaction[]
  meta: PageMeta
}

export interface AdminListingSeller {
  user_id: string
  nama_lengkap: string
  username?: string
  npm?: string
  fakultas?: string
  program_studi?: string
  email_kampus?: string
  status_verifikasi?: 'pending_otp' | 'verified' | 'blocked'
}

export interface AdminListing {
  product_id: string
  display_code?: string
  judul_produk: string
  deskripsi_produk: string
  kategori: string
  harga: number
  kondisi_barang: Condition
  status_stok: 'Available' | 'Sold'
  tanggal_unggah: string
  updated_at: string
  deleted_at?: string | null
  seller: AdminListingSeller
  fotos: ProductPhoto[]
}

export interface AdminListingListData {
  items: AdminListing[]
  meta: PageMeta
}

export type UserVerificationStatus = 'pending_otp' | 'verified' | 'blocked'

export const USER_STATUS_LABEL: Record<UserVerificationStatus, string> = {
  verified: 'Terverifikasi',
  pending_otp: 'Menunggu',
  blocked: 'Diblokir',
}

export interface AdminUser {
  user_id: string
  display_code: string
  nama_lengkap: string
  username: string
  npm: string
  fakultas: string
  fakultas_lengkap: string
  program_studi: string
  angkatan: string
  email_kampus: string
  role: 'user' | 'admin'
  status_verifikasi: UserVerificationStatus
  tanggal_registrasi: string
}

export interface AdminUserListData {
  items: AdminUser[]
  meta: PageMeta
}

export interface AdminStaffMember {
  id: string
  nama: string
  email: string
  npm: string
  peran: 'Super Admin' | 'Moderator'
  status: 'Aktif' | 'Nonaktif'
  ditambahkan: string
}

export interface AdminStaffData extends AdminStaffMember {
  password_sementara?: string
}

export interface AdminModerationSettings {
  auto_spam_filter: boolean
  new_account_listing_limit: boolean
  email_notifications: boolean
  max_reports_before_flag: number
  ai_hourly_limit: number
}

export interface AdminCategorySetting {
  nama: string
  deskripsi: string
  aktif: boolean
  jumlah_lapak: number
}

export interface AdminSettingsData {
  moderation: AdminModerationSettings
  staff: AdminStaffMember[]
  categories: AdminCategorySetting[]
}

function toQuery(q: AdminReportQuery) {
  const p = new URLSearchParams()
  if (q.status) p.set('status', q.status)
  if (q.page) p.set('page', String(q.page))
  if (q.limit) p.set('limit', String(q.limit))
  const s = p.toString()
  return s ? `?${s}` : ''
}

export const getAdminOverview = () =>
  request<AdminOverviewData>('GET', '/admin/overview', undefined, tok())

export const listAdminReports = (q: AdminReportQuery = {}) =>
  request<{ items: AdminReport[]; meta: PageMeta }>(
    'GET',
    `/admin/reports${toQuery({ page: 1, limit: 100, ...q })}`,
    undefined,
    tok(),
  )

export const moderateReport = (reportId: string, action: ModerationAction) =>
  request<AdminReport>(
    'POST',
    `/admin/reports/${encodeURIComponent(reportId)}/actions`,
    { action },
    tok(),
  )

export const summarizeReportsWithAi = (payload: AiSummaryRequest) =>
  request<AiSummaryData>('POST', '/admin/reports/ai-summary', payload, tok())

export const getReportAiSummary = (targetType: ReportTargetType, targetId: string) =>
  request<AiSummaryData>(
    'GET',
    `/admin/reports/ai-summary?target_type=${encodeURIComponent(targetType)}&target_id=${encodeURIComponent(targetId)}`,
    undefined,
    tok(),
  )

export const listReportAiSummaries = (params: { target_type?: ReportTargetType; page?: number; limit?: number } = {}) => {
  const p = new URLSearchParams()
  if (params.target_type) p.set('target_type', params.target_type)
  if (params.page) p.set('page', String(params.page))
  if (params.limit) p.set('limit', String(params.limit))
  const qs = p.toString()
  return request<AiSummaryListData>('GET', `/admin/reports/ai-summaries${qs ? `?${qs}` : ''}`, undefined, tok())
}

export const listAdminTransactions = (page = 1, limit = 100) =>
  request<AdminTransactionListData>('GET', `/admin/transactions?page=${page}&limit=${limit}`, undefined, tok())

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

/**
 * Di mode mock memakai /admin/listings (data lengkap mahasiswa Unpad).
 * Di mode backend live (OpenAPI v1.7.0) menggabungkan GET /products status Available & Sold.
 */
export async function listAdminListings(): Promise<AdminListingListData> {
  if (USE_MOCK) {
    return request<AdminListingListData>('GET', '/admin/listings?page=1&limit=100', undefined, tok())
  }
  const [avail, sold] = await Promise.all([
    request<{ items: AdminListing[]; meta: PageMeta }>('GET', '/products?status=Available&page=1&limit=100', undefined, tok()),
    request<{ items: AdminListing[]; meta: PageMeta }>('GET', '/products?status=Sold&page=1&limit=100', undefined, tok()).catch(() => ({
      items: [] as AdminListing[],
      meta: { page: 1, limit: 100, total: 0, total_page: 1 },
    })),
  ])
  const map = new Map<string, AdminListing>()
  for (const item of [...(avail.items ?? []), ...(sold.items ?? [])]) {
    map.set(item.product_id, item)
  }
  const items = [...map.values()].sort((a, b) => +new Date(b.tanggal_unggah) - +new Date(a.tanggal_unggah))
  return {
    items,
    meta: { page: 1, limit: 100, total: items.length, total_page: 1 },
  }
}

export const listAdminUsers = (page = 1, limit = 100) =>
  request<AdminUserListData>('GET', `/admin/users?page=${page}&limit=${limit}`, undefined, tok())

export const updateAdminUserStatus = (userId: string, status: UserVerificationStatus) =>
  request<AdminUser>('PUT', `/admin/users/${encodeURIComponent(userId)}/status`, { status_verifikasi: status }, tok())

export const getAdminSettings = () =>
  request<AdminSettingsData>('GET', '/admin/settings', undefined, tok())

export const updateAdminModerationSettings = (patch: Partial<AdminModerationSettings>) =>
  request<AdminModerationSettings>('PUT', '/admin/settings/moderation', patch, tok())

export const addAdminStaff = (payload: {
  nama: string
  email: string
  npm: string
  peran: 'Super Admin' | 'Moderator'
  password?: string
}) => request<AdminStaffData>('POST', '/admin/settings/staff', payload, tok())

export const toggleAdminStaffStatus = (staffId: string) =>
  request<AdminStaffMember>('PUT', `/admin/settings/staff/${encodeURIComponent(staffId)}/toggle`, undefined, tok())

export const createAdminCategory = (payload: { nama: string; deskripsi?: string }) =>
  request<AdminCategorySetting>('POST', '/admin/settings/categories', payload, tok())

export const renameAdminCategory = (nama: string, payload: { nama?: string; deskripsi?: string }) =>
  request<AdminCategorySetting>(
    'PUT',
    `/admin/settings/categories/${encodeURIComponent(nama)}`,
    payload,
    tok(),
  )

export const toggleAdminCategory = (nama: AdminCategorySetting['nama']) =>
  request<AdminCategorySetting>('PUT', `/admin/settings/categories/${encodeURIComponent(nama)}/toggle`, undefined, tok())

/**
 * Helper label tampilan ketika backend hanya mengembalikan UUID tanpa objek relasi.
 */
export function shortId(id?: string | null): string {
  if (!id) return '-'
  if (id.startsWith('#')) return id
  return `#${id.slice(0, 8).toUpperCase()}`
}

export function reporterName(r: AdminReport): string {
  return r.reporter?.nama_lengkap ?? `Mahasiswa (${shortId(r.reporter_user_id)})`
}

export function reportedTargetLabel(r: AdminReport): string {
  if (r.target_type === 'product') {
    if (r.reported_product?.judul_produk) {
      return r.reported_user?.nama_lengkap
        ? `${r.reported_product.judul_produk} · ${r.reported_user.nama_lengkap}`
        : r.reported_product.judul_produk
    }
    return `Produk ${shortId(r.reported_product_id ?? r.target_id)}`
  }
  return r.reported_user?.nama_lengkap ?? `Akun ${shortId(r.reported_user_id ?? r.target_id)}`
}

export function reportedPrimaryName(r: AdminReport): string {
  if (r.reported_user?.nama_lengkap) return r.reported_user.nama_lengkap
  if (r.reported_product?.judul_produk) return r.reported_product.judul_produk
  return `${r.target_type === 'product' ? 'Produk' : 'Akun'} ${shortId(r.target_id)}`
}
