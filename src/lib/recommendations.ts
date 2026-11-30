import type { Product } from './api/products'
import { recentSearches } from './recentSearches'
import { authSession } from './session'

interface BookmarkEntry {
  product_id: string
  kategori: string
  saved_at: number
}

interface ViewedEntry {
  product_id: string
  kategori: string
  viewed_at: number
}

interface CategoryAffinityEntry {
  score: number
  updated_at: number
}

type CategoryAffinityMap = Record<string, CategoryAffinityEntry>

const MAX_BOOKMARKS = 50
const MAX_VIEWED = 30
const DAY_MS = 24 * 60 * 60 * 1000
const HALF_LIFE_DAYS = 7

function scopeKey(prefix: string): string {
  const uid = authSession.user()?.user_id ?? 'guest'
  return `${prefix}_${uid}`
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* abaikan jika storage penuh / diblokir */
  }
}

function decay(score: number, updatedAt: number, now: number): number {
  const ageDays = Math.max(0, (now - updatedAt) / DAY_MS)
  return score * Math.pow(0.5, ageDays / HALF_LIFE_DAYS)
}

function norm(s?: string | null): string {
  return (s ?? '').trim().toLowerCase()
}

export const userSignals = {
  getBookmarks(): BookmarkEntry[] {
    const list = readJson<BookmarkEntry[]>(scopeKey('jl_bookmarks'), [])
    return Array.isArray(list) ? list : []
  },

  isBookmarked(productId: string): boolean {
    return this.getBookmarks().some((b) => b.product_id === productId)
  },

  toggleBookmark(product: Pick<Product, 'product_id' | 'kategori'>): boolean {
    const key = scopeKey('jl_bookmarks')
    const current = this.getBookmarks()
    const exists = current.some((b) => b.product_id === product.product_id)

    if (exists) {
      writeJson(
        key,
        current.filter((b) => b.product_id !== product.product_id),
      )
      return false
    }

    const next: BookmarkEntry[] = [
      { product_id: product.product_id, kategori: product.kategori, saved_at: Date.now() },
      ...current,
    ].slice(0, MAX_BOOKMARKS)
    writeJson(key, next)
    this.trackCategoryInterest(product.kategori, 4)
    return true
  },

  trackCategoryInterest(kategori: string, weight = 2): void {
    const cat = norm(kategori)
    if (!cat) return
    const key = scopeKey('jl_cat_affinity')
    const now = Date.now()
    const map = readJson<CategoryAffinityMap>(key, {})
    const prev = map[cat]
    const decayed = prev ? decay(prev.score, prev.updated_at, now) : 0
    map[cat] = {
      score: Math.min(40, Number((decayed + weight).toFixed(2))),
      updated_at: now,
    }
    writeJson(key, map)
  },

  getCategoryAffinity(): CategoryAffinityMap {
    return readJson<CategoryAffinityMap>(scopeKey('jl_cat_affinity'), {})
  },

  trackProductView(product: Pick<Product, 'product_id' | 'kategori'>): void {
    const key = scopeKey('jl_viewed_products')
    const now = Date.now()
    const current = readJson<ViewedEntry[]>(key, [])
    const filtered = (Array.isArray(current) ? current : []).filter(
      (v) => v.product_id !== product.product_id,
    )
    const next: ViewedEntry[] = [
      { product_id: product.product_id, kategori: product.kategori, viewed_at: now },
      ...filtered,
    ].slice(0, MAX_VIEWED)
    writeJson(key, next)
    this.trackCategoryInterest(product.kategori, 3)
  },

  getViewedProducts(): ViewedEntry[] {
    const list = readJson<ViewedEntry[]>(scopeKey('jl_viewed_products'), [])
    return Array.isArray(list) ? list : []
  },
}

/**
 * Mengurutkan produk rekomendasi untuk Beranda (HomePage) berbasis sinyal lokal:
 * 1. Eliminasi produk milik user sendiri & produk berstatus Sold.
 * 2. Skor gabungan dari:
 *    - Bookmark (produk & kategori tersimpan)
 *    - Riwayat pencarian terakhir (kecocokan judul, kategori, deskripsi)
 *    - Afinitas kategori dengan time-decay 7 hari (dari klik kategori, detail produk, bookmark)
 *    - Keterbaruan (urutan awal dari backend sebagai baseline & tie-breaker)
 */
export function rankRecommendedProducts(products: Product[], currentUserId?: string): Product[] {
  const eligible = products
    .map((product, index) => ({ product, index }))
    .filter(({ product }) => {
      if (product.status_stok === 'Sold') return false
      if (currentUserId && product.user_id && product.user_id === currentUserId) return false
      return true
    })

  if (eligible.length <= 1) {
    return eligible.map((e) => e.product)
  }

  const now = Date.now()
  const bookmarks = userSignals.getBookmarks()
  const bookmarkedIds = new Set(bookmarks.map((b) => b.product_id))
  const bookmarkedCatCounts = new Map<string, number>()
  for (const b of bookmarks) {
    const c = norm(b.kategori)
    if (c) bookmarkedCatCounts.set(c, (bookmarkedCatCounts.get(c) ?? 0) + 1)
  }

  const searches = recentSearches.get().map((s) => norm(s)).filter(Boolean)
  const affinityMap = userSignals.getCategoryAffinity()
  const viewedIds = new Set(
    userSignals
      .getViewedProducts()
      .filter((v) => now - v.viewed_at <= HALF_LIFE_DAYS * DAY_MS)
      .map((v) => v.product_id),
  )

  const scored = eligible.map(({ product, index }) => {
    let score = Math.max(0, 10 - index * 0.35)

    const title = norm(product.judul_produk)
    const category = norm(product.kategori)
    const desc = norm(product.deskripsi_produk)

    // 1. Sinyal bookmark
    if (bookmarkedIds.has(product.product_id)) {
      score += 18
    }
    const catBmCount = bookmarkedCatCounts.get(category) ?? 0
    if (catBmCount > 0) {
      score += Math.min(10, catBmCount * 5)
    }

    // 2. Sinyal riwayat pencarian
    let searchScore = 0
    for (let i = 0; i < searches.length; i++) {
      const term = searches[i]
      const recencyWeight = Math.max(0.4, 1 - i * 0.12)
      const tokens = term.split(/\s+/).filter((t) => t.length >= 2)

      if (title.includes(term)) {
        searchScore += 14 * recencyWeight
      } else if (tokens.length > 0 && tokens.some((tok) => title.includes(tok))) {
        searchScore += 9 * recencyWeight
      }

      if (category.includes(term) || (tokens.length > 0 && tokens.some((tok) => category.includes(tok)))) {
        searchScore += 10 * recencyWeight
      }

      if (desc && (desc.includes(term) || (tokens.length > 0 && tokens.some((tok) => desc.includes(tok))))) {
        searchScore += 5 * recencyWeight
      }
    }
    score += Math.min(24, searchScore)

    // 3. Afinitas kategori (time-decayed)
    const aff = affinityMap[category]
    if (aff) {
      const decayedScore = decay(aff.score, aff.updated_at, now)
      score += Math.min(20, decayedScore * 1.5)
    }

    // 4. Produk yang baru saja dilihat
    if (viewedIds.has(product.product_id)) {
      score += 3
    }

    return { product, index, score }
  })

  scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.index - b.index))
  return scored.map((s) => s.product)
}
