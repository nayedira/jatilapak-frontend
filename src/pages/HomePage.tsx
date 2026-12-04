import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import NotificationBell from '../components/NotificationBell'
import ProductCard from '../components/ProductCard'
import { Search } from 'react-feather'
import { getRecommendations, type Product } from '../lib/api/products'
import { logoutSession } from '../lib/api/auth'
import { ApiError } from '../lib/api/client'
import { authSession } from '../lib/session'

export default function HomePage() {
  const navigate = useNavigate()
  const user = authSession.user()

  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function logout() {
    void logoutSession()
    navigate('/login', { replace: true })
  }

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const rec = await getRecommendations(12)
        if (cancelled) return
        setProducts(rec.items ?? [])
      } catch (err) {
        if (cancelled) return
        if (err instanceof ApiError && err.httpStatus === 401) { logout(); return } // token kedaluwarsa
        setError(err instanceof ApiError ? err.message : 'Gagal memuat rekomendasi. Coba lagi.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="app-shell">
      <header className="app-header">
        <img className="logo" src="/logo.png" alt="JatiLapak" />
        <NotificationBell />
      </header>

      <main className="app-main">
        <h1 className="greet">Selamat datang{user ? `, ${user.nama_lengkap.split(' ')[0]}` : ''}</h1>

        <button
          type="button"
          className="home-search-pill"
          aria-label="Cari produk"
          onClick={() => navigate('/search')}
        >
          <Search size={18} color="#737373" />
          <span>Cari produk...</span>
        </button>

        {(loading || error || products.length > 0) && (
          <>
            <h2 className="section-title">Rekomendasi</h2>

            {loading && (
              <div className="home-grid">
                {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 184 }} />)}
              </div>
            )}
            {!loading && error && <p className="field-error" role="alert">{error}</p>}
            {!loading && !error && products.length > 0 && (
              <div className="home-grid">
                {products.map((p) => <ProductCard key={p.product_id} product={p} />)}
              </div>
            )}
          </>
        )}
      </main>

      <BottomNav active="home" />
    </div>
  )
}