import { Link } from 'react-router-dom'
import { Image as ImageIcon } from 'react-feather'
import { getProduct, type Product } from '../lib/api/products'
import { queryClient } from '../lib/queryClient'

const rupiah = (n: number) => 'Rp' + new Intl.NumberFormat('id-ID').format(n)

interface Props {
  product: Product
}

export default function ProductCard({ product }: Props) {
  const photo = product.fotos.find((f) => f.is_primary) ?? product.fotos[0]
  const to = `/produk/${product.product_id}`
  const prefetch = () => {
    void queryClient.prefetchQuery({
      queryKey: ['product', product.product_id],
      queryFn: () => getProduct(product.product_id),
      staleTime: 60_000,
    })
  }

  return (
    <article className="product-card">
      <Link
        to={to}
        className="product-card-link"
        aria-label={`Lihat ${product.judul_produk}`}
        onPointerEnter={prefetch}
        onFocus={prefetch}
      >
        <div className="product-photo-wrap">
          {photo
            ? <img className="product-photo" src={photo.url} alt="" loading="lazy" />
            : <ImageIcon size={36} color="#737373" aria-hidden="true" />}
        </div>
        <div className="product-body">
          <h3 className="product-name">{product.judul_produk}</h3>
          <p className="product-price">{rupiah(product.harga)}</p>
        </div>
      </Link>
    </article>
  )
}