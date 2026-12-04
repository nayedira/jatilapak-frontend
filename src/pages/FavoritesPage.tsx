import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useInfiniteQuery, type InfiniteData } from '@tanstack/react-query'
import { ArrowLeft, Bookmark } from 'react-feather'
import ProductTile from '../components/ProductTile'
import Button from '../components/Button'
import { getMyFavorites, type PageMeta, type Product } from '../lib/api/products'
import { ApiError } from '../lib/api/client'
import { authSession } from '../lib/session'
import { queryClient } from '../lib/queryClient'

type FavPage = { items: Product[]; meta: PageMeta }

export default function FavoritesPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [notice, setNotice] = useState('')

  const goBack = () => (location.key !== 'default' ? navigate(-1) : navigate('/profil'))

  const q = useInfiniteQuery<FavPage>({
    queryKey: ['favorites'],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getMyFavorites(pageParam as number, 20),
    getNextPageParam: (lastPage) => {
      const m = lastPage.meta
      return m && m.page < m.total_page ? m.page + 1 : undefined
    },
  })

  useEffect(() => {
    if (q.error instanceof ApiError && q.error.httpStatus === 401) {
      authSession.clear()
      navigate('/login', { replace: true })
    }
  }, [q.error, navigate])

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(''), 2500)
    return () => clearTimeout(t)
  }, [notice])

  function handleToggleFavorite(productId: string, isFavorited: boolean) {
    if (!isFavorited) {
      queryClient.setQueryData<InfiniteData<FavPage>>(['favorites'], (old) => {
        if (!old) return old
        return {
          ...old,
          pages: old.pages.map((p) => ({
            ...p,
            items: (p.items ?? []).filter((item) => item.product_id !== productId),
            meta: p.meta ? { ...p.meta, total: Math.max(0, p.meta.total - 1) } : p.meta,
          })),
        }
      })
      void queryClient.invalidateQueries({ queryKey: ['profile', 'counts'] })
      void queryClient.invalidateQueries({ queryKey: ['product', productId] })
      setNotice('Dihapus dari favorit.')
    }
  }

  const pages = q.data?.pages
  const items = useMemo<Product[]>(
    () => (pages ? pages.flatMap((p) => p.items ?? []) : []),
    [pages],
  )
  const meta = pages && pages.length > 0 ? pages[pages.length - 1].meta : null
  const loading = q.isPending
  const error = q.error
    ? (q.error instanceof ApiError ? q.error.message : 'Gagal memuat daftar favorit.')
    : ''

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
        {!loading && !error && meta && items.length > 0 && (
          <div className="result-count" aria-live="polite">
            {meta.total} produk tersimpan
          </div>
        )}

        {loading && (
          <div className="result-grid">
            {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 170 }} />)}
          </div>
        )}

        {!loading && error && (
          <p className="field-error" role="alert" style={{ padding: '24px 20px', textAlign: 'center' }}>
            {error}
          </p>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="empty-state">
            <div className="empty-illus">
              <Bookmark size={44} color="#110E0F" strokeWidth={1.8} />
            </div>
            <h2 className="section-title" style={{ margin: 0 }}>Belum ada produk favorit</h2>
            <p className="empty-desc">
              Simpan produk yang kamu suka agar mudah ditemukan kembali
            </p>
            <Button variant="outline" style={{ width: 'auto', padding: '0 24px', marginTop: 8 }} onClick={() => navigate('/katalog')}>
              Jelajahi Katalog
            </Button>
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
            {q.hasNextPage && (
              <div style={{ padding: '0 20px 32px' }}>
                <Button variant="outline" loading={q.isFetchingNextPage} onClick={() => void q.fetchNextPage()}>
                  Muat lebih banyak
                </Button>
              </div>
            )}
          </>
        )}
      </main>

      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  )
}
