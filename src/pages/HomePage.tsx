import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import CodMap from '../components/CodMap'
import ProductCard from '../components/ProductCard'
import { Bell, MapPin } from 'react-feather'
import {
  getRecommendations,
  listMeetingPoints,
  type Product,
  type MeetingPoint,
} from '../lib/api/products'
import { logoutSession } from '../lib/api/auth'
import { ApiError } from '../lib/api/client'
import { authSession } from '../lib/session'

export default function HomePage() {
  const navigate = useNavigate()
  const user = authSession.user()

  const [products, setProducts] = useState<Product[]>([])
  const [strategy, setStrategy] = useState<'personalized' | 'popular'>('popular')
  const [points, setPoints] = useState<MeetingPoint[]>([])
  const [selectedPointId, setSelectedPointId] = useState('')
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
        const [rec, mp] = await Promise.all([
          getRecommendations(12),
          listMeetingPoints().catch(() => null),
        ])
        if (cancelled) return
        setProducts(rec.items ?? [])
        setStrategy(rec.strategy ?? 'popular')
        const pts = (Array.isArray(mp) ? mp : mp?.items) ?? []
        setPoints(pts)
        setSelectedPointId((prev) => prev || pts[0]?.location_id || '')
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

  const point = useMemo(
    () => points.find((p) => p.location_id === selectedPointId) ?? points[0] ?? null,
    [points, selectedPointId],
  )

  const recHeading = strategy === 'personalized' ? 'Rekomendasi untukmu' : 'Produk Populer'

  return (
    <div className="app-shell">
      <header className="app-header">
        <img className="logo" src="/logo.png" alt="JatiLapak" />
        <button className="icon-btn" aria-label="Notifikasi"><Bell size={18} color="#110E0F" /></button>
      </header>

      <main className="app-main">
        <h1 className="greet">Selamat datang{user ? `, ${user.nama_lengkap.split(' ')[0]}` : ''}</h1>

        {point && (
          <section className="cod-card" aria-label="Titik COD">
            <div className="cod-row">
              <div className="cod-icon"><MapPin size={18} color="#0D9488" /></div>
              <div>
                <div className="cod-title">Titik COD dipilih</div>
                <div className="cod-sub">
                  {point.nama_titik_temu}{point.pin_point_notes ? ` · ${point.pin_point_notes}` : ''}
                </div>
              </div>
            </div>
            <div className="cod-note">Sekitar kampus · radius 600 m</div>
          </section>
        )}

        <CodMap
          points={points}
          selectedId={point?.location_id}
          onSelect={setSelectedPointId}
          height={152}
          interactive
          accent="teal"
          chipText={point ? point.nama_titik_temu : 'Sekitar kampus · radius 600 m'}
        />

        {(loading || error || products.length > 0) && (
          <>
            <h2 className="section-title">{recHeading}</h2>

            {loading && <div className="product-list"><div className="skeleton" /><div className="skeleton" /></div>}
            {!loading && error && <p className="field-error" role="alert">{error}</p>}
            {!loading && !error && products.length > 0 && (
              <div className="product-list">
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