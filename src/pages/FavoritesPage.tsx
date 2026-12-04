import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Bookmark } from 'react-feather'
import ProductTile from '../components/ProductTile'
import Button from '../components/Button'
import { getMyFavorites, type PageMeta, type Product } from '../lib/api/products'
import { ApiError } from '../lib/api/client'
import { authSession } from '../lib/session'

export default function FavoritesPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const [items, setItems] = useState<Product[]>([])
  const [meta, setMeta] = useState<PageMeta | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const goBack = () => (location.key !== 'default' ? navigate(-1) : navigate('/profil'))

  const handleError = useCallback((err: unknown) => {
    if (err instanceof ApiError && err.httpStatus === 401) {
      authSession.clear()
      navigate('/login', { replace: true })
      return
    }
    setError(err instanceof ApiError ? err.message : 'Gagal memuat daftar favorit.')
  }, [navigate])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    getMyFavorites(1, 20)
      .then((d) => {
        if (!cancelled) {
          setItems(d.items ?? [])
          setMeta(d.meta ?? null)
        }
      })
      .catch((e) => { if (!cancelled) handleError(e) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [handleError])

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(''), 2500)
    return () => clearTimeout(t)
  }, [notice])

  async function loadMore() {
    if (!meta || loadingMore || meta.page >= meta.total_page) return
    setLoadingMore(true)
    try {
      const d = await getMyFavorites(meta.page + 1, 20)
      setItems((prev) => [...prev, ...(d.items ?? [])])
      setMeta(d.meta)
    } catch (e) {
      handleError(e)
    } finally {
      setLoadingMore(false)
    }
  }

  function handleToggleFavorite(productId: string, isFavorited: boolean) {
    if (!isFavorited) {
      setItems((prev) => prev.filter((p) => p.product_id !== productId))
      setMeta((prev) => (prev ? { ...prev, total: Math.max(0, prev.total - 1) } : prev))
      setNotice('Dihapus dari favorit.')
    }
  }

  const hasMore = !!meta && meta.page < meta.total_page

  return (
    <div className="app-shell">
      <header className="detail-header">
        <button className="icon-plain" aria-label="Kembali" onClick={goBack}>
          <ArrowLeft size={24} color="#1b1b1b" />
        </button>
        <h1>Favorit Saya</h1>
        <span />
      </header>

      <main style={{ paddingBottom: 32 }}>
        {!loading && !error && meta && (
          <div className={`result-count${items.length === 0 ? ' empty' : ''}`} aria-live="polite">
            {meta.total} produk tersimpan
          </div>
        )}

        {loading && (
          <div className="result-grid">
            {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 170 }} />)}
          </div>
        )}

        {!loading && error && (
          <p className="field-error" role="alert" style={{ padding: '0 20px' }}>{error}</p>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="empty-state">
            <div className="empty-illus"><Bookmark size={44} color="#110E0F" strokeWidth={1.8} /></div>
            <h2 className="section-title" style={{ margin: 0 }}>Belum ada produk favorit</h2>
            <p className="empty-desc">Simpan produk yang kamu suka agar mudah ditemukan kembali</p>
            <div style={{ marginTop: 16 }}>
              <Button variant="outline" onClick={() => navigate('/katalog')}>Jelajahi Katalog</Button>
            </div>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <>
            <div className="result-grid">
              {items.map((p) => (
                <ProductTile
                  key={p.product_id}
                  product={p}
                  variant="catalog"
                  initialSaved
                  showBookmark
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
            {hasMore && (
              <div style={{ padding: '12px 20px 0' }}>
                <Button variant="outline" loading={loadingMore} onClick={loadMore}>Muat lebih banyak</Button>
              </div>
            )}
          </>
        )}
      </main>

      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  )
}
