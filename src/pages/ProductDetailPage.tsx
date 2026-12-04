import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Bookmark, Flag, Image as ImageIcon, User } from 'react-feather'
import {
  addFavorite,
  getProduct,
  getSellerRating,
  getSimilarProducts,
  removeFavorite,
  type ProductDetail,
  type ProductPhoto,
  type ReviewSummary,
} from '../lib/api/products'
import { ApiError } from '../lib/api/client'
import { authSession } from '../lib/session'
import { openRoom } from '../lib/api/chat'
import { getReviews } from '../lib/api/profile'
import { queryClient } from '../lib/queryClient'
import ReportModal from '../components/ReportModal'
import ProductTile from '../components/ProductTile'

const nf = new Intl.NumberFormat('id-ID')

function PhotoCarousel({ photos, title }: { photos: ProductPhoto[]; title: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [idx, setIdx] = useState(0)
  const sorted = [...photos].sort((a, b) => a.urutan - b.urutan)

  function onScroll() {
    const el = ref.current
    if (el && el.clientWidth) setIdx(Math.round(el.scrollLeft / el.clientWidth))
  }
  function go(i: number) {
    const el = ref.current
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
  }

  return (
    <>
      <div className="carousel" ref={ref} onScroll={onScroll} aria-label={`Foto ${title}`}>
        {sorted.length === 0 ? (
          <div className="slide"><ImageIcon size={56} color="#110E0F" aria-hidden="true" /></div>
        ) : (
          sorted.map((f, i) => (
            <div className="slide" key={f.foto_id}>
              <img src={f.url} alt={`${title}, foto ${i + 1}`} draggable={false} />
            </div>
          ))
        )}
      </div>
      {sorted.length > 1 && (
        <div className="dots">
          {sorted.map((f, i) => (
            <button key={f.foto_id} className="dot" aria-label={`Foto ${i + 1}`}
              aria-current={i === idx} onClick={() => go(i)} />
          ))}
        </div>
      )}
    </>
  )
}

function Stars({ rating }: { rating: ReviewSummary | null }) {
  if (!rating) return null
  if (rating.average_rating === null) return <span className="stars-none">Belum ada ulasan</span>
  const avg = rating.average_rating
  const n = Math.round(avg)
  return (
    <span className="stars" role="img" aria-label={`Rating ${avg.toFixed(1)} dari 5`}>
      {'★'.repeat(n)}<span className="off">{'★'.repeat(5 - n)}</span>
      <small>{avg.toFixed(1)} ({rating.total_reviews})</small>
    </span>
  )
}

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const [favBusy, setFavBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [opening, setOpening] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [reviewsOpen, setReviewsOpen] = useState(false)

  const goBack = () => (location.key !== 'default' ? navigate(-1) : navigate('/katalog'))

  const productQuery = useQuery({
    queryKey: ['product', id],
    queryFn: () => getProduct(id!),
    enabled: Boolean(id),
  })

  const product = productQuery.data ?? null
  const sellerId = product?.user_id
  const productId = product?.product_id

  const ratingQuery = useQuery({
    queryKey: ['seller-rating', sellerId],
    queryFn: () => getSellerRating(sellerId!),
    enabled: Boolean(sellerId),
  })

  const sellerReviewsQuery = useQuery({
    queryKey: ['seller-reviews', sellerId],
    queryFn: () => getReviews(sellerId!, 1, 5),
    enabled: Boolean(sellerId) && reviewsOpen,
  })

  const similarQuery = useQuery({
    queryKey: ['product-similar', productId],
    queryFn: () => getSimilarProducts(productId!, 6),
    enabled: Boolean(productId),
  })

  useEffect(() => {
    if (productQuery.error instanceof ApiError && productQuery.error.httpStatus === 401) {
      authSession.clear()
      navigate('/login', { replace: true })
    }
  }, [productQuery.error, navigate])

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(''), 3000)
    return () => clearTimeout(t)
  }, [notice])

  const favorited = Boolean(product?.is_favorited)

  async function toggleFavorite() {
    if (!product || favBusy) return
    setFavBusy(true)
    try {
      const res = favorited
        ? await removeFavorite(product.product_id)
        : await addFavorite(product.product_id)
      queryClient.setQueryData<ProductDetail>(['product', id], (old) =>
        old ? { ...old, is_favorited: res.is_favorited } : old,
      )
      void queryClient.invalidateQueries({ queryKey: ['favorites'] })
      void queryClient.invalidateQueries({ queryKey: ['profile', 'counts'] })
      setNotice(res.is_favorited ? 'Produk disimpan ke favorit.' : 'Produk dihapus dari favorit.')
    } catch (err) {
      if (err instanceof ApiError && err.httpStatus === 401) {
        authSession.clear()
        navigate('/login', { replace: true })
        return
      }
      setNotice(err instanceof ApiError ? err.message : 'Gagal memperbarui favorit.')
    } finally {
      setFavBusy(false)
    }
  }

  async function startChat() {
    if (!product || opening) return
    setOpening(true)
    try {
      const room = await openRoom(product.product_id)
      void queryClient.invalidateQueries({ queryKey: ['chat', 'rooms'] })
      navigate(`/chat/${room.room_id}`, { state: { room } })
    } catch (err) {
      setNotice(err instanceof ApiError ? err.message : 'Gagal membuka chat. Coba lagi.')
    } finally {
      setOpening(false)
    }
  }

  const header = (
    <header className="detail-header">
      <button className="icon-plain" aria-label="Kembali" onClick={goBack}>
        <ArrowLeft size={24} color="#1b1b1b" />
      </button>
      <h1>Detail Produk</h1>
      {product ? (
        <button
          className="icon-plain"
          aria-label={favorited ? 'Hapus dari favorit' : 'Simpan ke favorit'}
          aria-pressed={favorited}
          disabled={favBusy}
          onClick={toggleFavorite}
        >
          <Bookmark size={22} color="#1b1b1b" fill={favorited ? '#1b1b1b' : 'none'} />
        </button>
      ) : (
        <span />
      )}
    </header>
  )

  const loading = productQuery.isPending
  const error = productQuery.error
    ? (productQuery.error instanceof ApiError && productQuery.error.httpStatus === 404
        ? 'Produk tidak ditemukan atau sudah dihapus.'
        : productQuery.error instanceof ApiError
          ? productQuery.error.message
          : 'Gagal memuat produk. Coba lagi.')
    : ''

  if (loading) {
    return (
      <div className="app-shell">
        {header}
        <main className="detail-main">
          <div className="skeleton" style={{ height: 190 }} />
          <div className="skeleton" style={{ height: 24, width: '50%', margin: '20px 0 10px' }} />
          <div className="skeleton" style={{ height: 80 }} />
        </main>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="app-shell">
        {header}
        <main className="detail-main">
          <p className="field-error" role="alert" style={{ marginTop: 32, textAlign: 'center' }}>{error || 'Produk tidak ditemukan.'}</p>
          <button className="btn outline" style={{ marginTop: 16 }} onClick={() => navigate('/katalog')}>Kembali ke katalog</button>
        </main>
      </div>
    )
  }

  const similar = similarQuery.data ?? []
  const rating = ratingQuery.data ?? null
  const me = authSession.user()?.user_id
  const isOwner = product.user_id === me
  const sold = product.status_stok === 'Sold'
  const chatLabel = isOwner ? 'Lapak kamu' : sold ? 'Sudah terjual' : 'Chat Penjual'

  return (
    <div className="app-shell">
      {header}

      <main className="detail-main">
        <PhotoCarousel photos={product.fotos} title={product.judul_produk} />

        <h2 className="detail-title">{product.judul_produk}</h2>
        <p className="detail-price">Rp{nf.format(product.harga)}</p>
        <div className="tags">
          <span className="tag">{product.kategori}</span>
          <span className="tag">{product.kondisi_barang === 'Used' ? 'Bekas' : 'Baru'}</span>
          {sold && <span className="tag sold">Terjual</span>}
        </div>

        <h3 className="detail-h">Deskripsi</h3>
        <p className="detail-desc">{product.deskripsi_produk}</p>

        <div className="divider" />

        <div className="seller">
          <div className="avatar">
            {product.seller.foto_profil_url
              ? <img src={product.seller.foto_profil_url} alt="" />
              : <User size={22} color="#757575" aria-hidden="true" />}
          </div>
          <div style={{ flex: 1 }}>
            <p className="seller-name">{product.seller.nama_lengkap}</p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <Stars rating={rating} />
              {rating && rating.total_reviews > 0 && (
                <button
                  type="button"
                  className="icon-plain"
                  onClick={() => setReviewsOpen((v) => !v)}
                  style={{ fontSize: 12, color: '#C1082E', fontWeight: 600 }}
                >
                  {reviewsOpen ? 'Tutup ulasan' : 'Lihat ulasan'}
                </button>
              )}
            </div>
          </div>
        </div>

        {reviewsOpen && (
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {sellerReviewsQuery.isPending && <p style={{ fontSize: 13, color: '#666' }}>Memuat ulasan...</p>}
            {sellerReviewsQuery.data?.items.map((rev) => (
              <div key={rev.review_id} style={{ padding: '10px 12px', borderRadius: 10, background: '#f7f7f7', fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ color: '#C1082E' }}>{'★'.repeat(rev.skor_rating)}<span style={{ color: '#ccc' }}>{'★'.repeat(5 - rev.skor_rating)}</span></span>
                  <span style={{ fontSize: 11, color: '#777' }}>{new Date(rev.waktu_ulasan).toLocaleDateString('id-ID')}</span>
                </div>
                <p style={{ margin: 0, color: '#222' }}>{rev.teks_ulasan}</p>
              </div>
            ))}
          </div>
        )}

        {similar.length > 0 && (
          <>
            <div className="divider" />
            <h3 className="detail-h" style={{ marginBottom: 12 }}>Produk Serupa</h3>
            <div className="result-grid" style={{ padding: 0 }}>
              {similar.map((item) => (
                <ProductTile key={item.product_id} product={item} variant="catalog" />
              ))}
            </div>
          </>
        )}
      </main>

      {notice && <div className="toast" role="status">{notice}</div>}

      <div className="detail-bar">
        <button className="report-btn" aria-label="Laporkan produk" disabled={isOwner}
          onClick={() => setReportOpen(true)}>
          <Flag size={20} color="#be123c" />
        </button>
        <button className="btn" disabled={isOwner || sold || opening} onClick={startChat}>
          {opening ? 'Membuka…' : chatLabel}
        </button>
      </div>
      <ReportModal open={reportOpen} targetType="product" targetId={product.product_id}
        onClose={() => setReportOpen(false)} onDone={setNotice} />
    </div>
  )
}
