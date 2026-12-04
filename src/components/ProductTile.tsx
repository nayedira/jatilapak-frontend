import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Image as ImageIcon } from 'react-feather'
import { addFavorite, getProduct, removeFavorite, type Product } from '../lib/api/products'
import { queryClient } from '../lib/queryClient'

const nf = new Intl.NumberFormat('id-ID')

interface Props {
  product: Product
  variant?: 'catalog' | 'result'
  initialSaved?: boolean
  showBookmark?: boolean
  onToggleFavorite?: (productId: string, isFavorited: boolean) => void
}

export default function ProductTile({
  product,
  variant = 'catalog',
  initialSaved,
  showBookmark,
  onToggleFavorite,
}: Props) {
  const [saved, setSaved] = useState(initialSaved ?? product.is_favorited ?? false)
  const [busy, setBusy] = useState(false)
  const photo = product.fotos.find((f) => f.is_primary) ?? product.fotos[0]
  const price = variant === 'result' ? `Rp${nf.format(product.harga)}` : `Rp ${nf.format(product.harga)}`
  const to = `/produk/${product.product_id}`
  const displayBookmark = showBookmark ?? variant === 'catalog'
  const isSold = product.status_stok === 'Sold'
  const prefetch = () => {
    void queryClient.prefetchQuery({
      queryKey: ['product', product.product_id],
      queryFn: () => getProduct(product.product_id),
      staleTime: 60_000,
    })
  }

  async function handleToggle() {
    if (busy) return
    setBusy(true)
    try {
      const res = saved
        ? await removeFavorite(product.product_id)
        : await addFavorite(product.product_id)
      setSaved(res.is_favorited)
      onToggleFavorite?.(product.product_id, res.is_favorited)
    } catch {
      // biarkan state sebelumnya bila gagal
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className={`tile tile-${variant}`} onPointerEnter={prefetch}>
      <Link to={to} className="tile-photo" aria-label={`Lihat ${product.judul_produk}`} style={{ position: 'relative' }} onFocus={prefetch}>
        {photo
          ? <img src={photo.url} alt="" loading="lazy" />
          : <ImageIcon size={40} color="#110E0F" aria-hidden="true" />}
        {isSold && (
          <span
            className="tag sold"
            style={{ position: 'absolute', top: 8, left: 8, margin: 0, fontSize: 11, padding: '2px 8px' }}
          >
            Terjual
          </span>
        )}
      </Link>
      <div className="tile-body">
        <Link to={to} className="tile-text">
          <h3 className="tile-name">{product.judul_produk}</h3>
          <p className="tile-price">{price}</p>
        </Link>
        {displayBookmark && (
          <button className="bookmark" aria-label={saved ? 'Hapus dari favorit' : 'Simpan ke favorit'}
            aria-pressed={saved} disabled={busy} onClick={handleToggle}>
            <Bookmark size={22} color="#000" fill={saved ? '#000' : 'none'} />
          </button>
        )}
      </div>
    </article>
  )
}