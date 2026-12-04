import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import NotificationBell from '../components/NotificationBell'
import ProductCard from '../components/ProductCard'
import { Search } from 'react-feather'
import { getRecommendations } from '../lib/api/products'
import { logoutSession } from '../lib/api/auth'
import { ApiError } from '../lib/api/client'
import { authSession } from '../lib/session'

export default function HomePage() {
  const navigate = useNavigate()
  const user = authSession.user()

  const q = useQuery({
    queryKey: ['recommendations', 12],
    queryFn: () => getRecommendations(12),
  })

  useEffect(() => {
    if (q.error instanceof ApiError && q.error.httpStatus === 401) {
      void logoutSession()
      navigate('/login', { replace: true })
    }
  }, [q.error, navigate])

  const products = q.data?.items ?? []
  const loading = q.isPending
  const error = q.error
    ? (q.error instanceof ApiError ? q.error.message : 'Gagal memuat rekomendasi. Coba lagi.')
    : ''

  return (
    <>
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
    </>
  )
}
