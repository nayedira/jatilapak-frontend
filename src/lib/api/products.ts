import { request } from './client'
import { authSession } from '../session'

export interface CategoryOption {
  nama: string
  deskripsi: string
}
export const listCategories = () =>
  request<{ items: CategoryOption[] }>('GET', '/categories', undefined, authSession.token()).then((res) => res.items)
export type Condition = 'Used' | 'New'

export interface ProductPhoto { foto_id: string; url: string; urutan: number; is_primary: boolean }

export interface Product {
  product_id: string
  user_id?: string
  judul_produk: string
  deskripsi_produk?: string
  kategori: string
  harga: number
  kondisi_barang: Condition
  status_stok?: 'Available' | 'Sold'
  tanggal_unggah?: string
  tanggal_terjual?: string | null
  lokasi?: string
  fotos: ProductPhoto[]
  is_favorited?: boolean
}

export interface PageMeta { page: number; limit: number; total: number; total_page: number }

export interface ProductListData {
  items: Product[]
  meta: PageMeta
  did_you_mean?: string
}

export interface RecommendationResult {
  items: Product[]
  strategy: 'personalized' | 'popular'
  personalized: boolean
}

export interface FavoriteStatus {
  product_id: string
  is_favorited: boolean
}

export interface ProductQuery {
  q?: string
  kategori?: string
  kondisi?: Condition
  min_price?: number
  max_price?: number
  sort?: string // 'harga' | '-harga' | '-tanggal_unggah' (kosong = relevan saat q ada)
  page?: number
  limit?: number
}

export interface MeetingPoint {
  location_id: string
  nama_titik_temu: string
  pin_point_notes?: string | null
  latitude: number
  longitude: number
}

function toQuery(q: ProductQuery) {
  const p = new URLSearchParams()
  Object.entries(q).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.set(k, String(v))
  })
  const s = p.toString()
  return s ? `?${s}` : ''
}

export const listProducts = (q: ProductQuery = {}) =>
  request<ProductListData>(
    'GET', `/products${toQuery({ page: 1, limit: 20, ...q })}`, undefined, authSession.token(),
  )

export const getRecommendations = (limit = 12) =>
  request<RecommendationResult>(
    'GET', `/products/recommendations?limit=${encodeURIComponent(String(limit))}`, undefined, authSession.token(),
  )

export const getSimilarProducts = (productId: string, limit = 8) =>
  request<{ items: Product[] }>(
    'GET', `/products/${encodeURIComponent(productId)}/similar?limit=${encodeURIComponent(String(limit))}`, undefined, authSession.token(),
  ).then((res) => res.items ?? [])

export const addFavorite = (productId: string) =>
  request<FavoriteStatus>('POST', `/products/${encodeURIComponent(productId)}/favorite`, undefined, authSession.token())

export const removeFavorite = (productId: string) =>
  request<FavoriteStatus>('DELETE', `/products/${encodeURIComponent(productId)}/favorite`, undefined, authSession.token())

export const getMyFavorites = (page = 1, limit = 20) =>
  request<ProductListData>(
    'GET', `/users/me/favorites?page=${encodeURIComponent(String(page))}&limit=${encodeURIComponent(String(limit))}`, undefined, authSession.token(),
  )

export const listMeetingPoints = () =>
  request<MeetingPoint[] | { items: MeetingPoint[] }>('GET', '/meeting-points', undefined, authSession.token())

export interface Seller {
  user_id: string
  nama_lengkap: string
  foto_profil_url?: string | null
}

export interface ProductDetail extends Product {
  user_id: string
  deskripsi_produk: string
  seller: Seller
  is_favorited?: boolean
}

export interface ReviewSummary {
  average_rating: number | null // null jika belum ada ulasan (bukan 0)
  total_reviews: number
}

export const getProduct = (id: string) =>
  request<ProductDetail>('GET', `/products/${encodeURIComponent(id)}`, undefined, authSession.token())

export const getSellerRating = (userId: string) =>
  request<ReviewSummary>('GET', `/users/${encodeURIComponent(userId)}/reviews?page=1&limit=1`, undefined, authSession.token())