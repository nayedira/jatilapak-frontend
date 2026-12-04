import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, MapPin } from 'react-feather'
import { addFavorite, removeFavorite, type Product } from '../lib/api/products'

const rupiah = (n: number) => 'Rp ' + new Intl.NumberFormat('id-ID').format(n)

interface Props {
  product: Product
  initialSaved?: boolean
  onToggle?: (productId: string, isFavorited: boolean) => void
}

export default function ProductCard({ product, initialSaved, onToggle }: Props) {
  const [saved, setSaved] = useState(initialSaved ?? product.is_favorited ?? false)
  const [busy, setBusy] = useState(false)
  const photo = product.fotos.find((f) => f.is_primary) ?? product.fotos[0]
  const to = `/produk/${product.product_id}`

  async function handleToggleBookmark() {
    if (busy) return
    setBusy(true)
    try {
      const res = saved
        ? await removeFavorite(product.product_id)
        : await addFavorite(product.product_id)
      setSaved(res.is_favorited)
      onToggle?.(product.product_id, res.is_favorited)
    } catch {
      // biarkan state sebelumnya bila gagal
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="product-card">
      <Link to={to} aria-label={`Lihat ${product.judul_produk}`} style={{ display: 'block' }}>
        {photo
          ? <img className="product-photo" src={photo.url} alt="" loading="lazy" />
          : <div className="product-photo" aria-hidden="true" />}
      </Link>
      <div className="product-body">
        <Link to={to} className="plain-link">
          <h3 className="product-name">{product.judul_produk}</h3>
          <p className="product-price">{rupiah(product.harga)}</p>
          {product.lokasi && (
            <div className="product-loc"><MapPin size={12} color="#000" />{product.lokasi}</div>
          )}
        </Link>
        <button className="bookmark" aria-label={saved ? 'Hapus dari favorit' : 'Simpan ke favorit'}
          aria-pressed={saved} disabled={busy} onClick={handleToggleBookmark}>
          <Bookmark size={22} color="#000" fill={saved ? '#000' : 'none'} />
        </button>
      </div>
    </article>
  )
}