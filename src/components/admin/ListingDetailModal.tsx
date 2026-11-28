import { useEffect, useState } from 'react'
import { ExternalLink, Image as ImageIcon, X } from 'react-feather'
import { shortId, type AdminListing } from '../../lib/api/admin'

interface Props {
  listing: AdminListing | null
  onClose: () => void
}

const nf = new Intl.NumberFormat('id-ID')
const dtf = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

function fmtDt(iso: string) {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : dtf.format(d).replace('.', ':')
}

function deriveUsername(email?: string, fallbackName?: string) {
  if (email && email.includes('@')) return email.split('@')[0]
  if (fallbackName) return fallbackName.toLowerCase().replace(/\s+/g, '')
  return '-'
}

export default function ListingDetailModal({ listing, onClose }: Props) {
  if (!listing) return null
  return <ListingDetailDialog key={listing.product_id} listing={listing} onClose={onClose} />
}

function ListingDetailDialog({ listing, onClose }: { listing: AdminListing; onClose: () => void }) {
  const [showSellerMore, setShowSellerMore] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const photos = [...(listing.fotos ?? [])].sort((a, b) => a.urutan - b.urutan)
  const isSold = listing.status_stok === 'Sold'
  const isDeleted = Boolean(listing.deleted_at)
  const statusLabel = isDeleted ? 'Dihapus' : isSold ? 'Terjual' : 'Aktif'
  const statusClass = isDeleted ? 'adm-badge st-rejected' : isSold ? 'adm-badge st-rejected' : 'adm-badge st-resolved'

  return (
    <div className="adm-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="adm-modal wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adm-listing-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="adm-modal-head">
          <div>
            <h2 id="adm-listing-title">Detail Lapak</h2>
            <p className="adm-modal-id">
              Informasi lengkap mengenai pelapak dan barang · ID:{' '}
              <strong>{listing.display_code ?? shortId(listing.product_id)}</strong>
            </p>
          </div>
          <button type="button" className="adm-icon-circle" aria-label="Tutup modal" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="adm-info-box">
          <h3>Informasi Pelapak</h3>
          <div className="adm-seller-grid">
            <div className="adm-kv">
              <span>Username</span>
              <strong>{listing.seller.username ?? deriveUsername(listing.seller.email_kampus, listing.seller.nama_lengkap)}</strong>
            </div>
            <div className="adm-kv">
              <span>Nama</span>
              <strong>{listing.seller.nama_lengkap}</strong>
            </div>
            <div className="adm-kv">
              <span>NPM</span>
              <strong>{listing.seller.npm ?? '-'}</strong>
            </div>
            <div className="adm-kv">
              <span>Fakultas</span>
              <strong>{listing.seller.fakultas ?? '-'}</strong>
            </div>
            <div className="adm-kv">
              <span>Email</span>
              <strong>{listing.seller.email_kampus ?? '-'}</strong>
            </div>
          </div>

          {showSellerMore && (
            <div className="adm-seller-extra">
              <div className="adm-kv">
                <span>Program Studi</span>
                <strong>{listing.seller.program_studi ?? '-'}</strong>
              </div>
              <div className="adm-kv">
                <span>Status Verifikasi</span>
                <strong>{listing.seller.status_verifikasi ?? 'verified'}</strong>
              </div>
              <div className="adm-kv">
                <span>User ID</span>
                <strong>{listing.seller.user_id}</strong>
              </div>
            </div>
          )}

          <div style={{ marginTop: 4 }}>
            <button
              type="button"
              className="adm-btn adm-btn-dark adm-btn-sm"
              onClick={() => setShowSellerMore((v) => !v)}
            >
              {showSellerMore ? 'Sembunyikan' : 'Selengkapnya'}
            </button>
          </div>
        </div>

        <div className="adm-info-box">
          <h3>Detail Barang</h3>
          <div className="adm-item-meta-grid">
            <div className="adm-kv">
              <span>Tanggal Unggah</span>
              <strong>{fmtDt(listing.tanggal_unggah)} WIB</strong>
            </div>
            <div className="adm-kv">
              <span>Nama Barang</span>
              <strong>{listing.judul_produk}</strong>
            </div>
            <div className="adm-kv">
              <span>Kategori &amp; Kondisi</span>
              <strong>
                {listing.kategori} · {listing.kondisi_barang === 'New' ? 'Baru' : 'Bekas'}
              </strong>
            </div>
            <div className="adm-kv">
              <span>Harga</span>
              <strong style={{ color: 'var(--color-primary)' }}>Rp {nf.format(listing.harga)}</strong>
            </div>
            <div className="adm-kv">
              <span>Status</span>
              <div>
                <span className={statusClass}>{statusLabel}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="adm-info-box">
          <h3>Deskripsi &amp; Foto</h3>
          <div className="adm-desc-photo-grid">
            <p className="adm-listing-desc">{listing.deskripsi_produk}</p>

            {photos.length === 0 ? (
              <div className="adm-photo-empty">
                <ImageIcon size={28} color="var(--color-muted)" />
                <span>Belum ada foto produk</span>
              </div>
            ) : (
              <div className={`adm-photo-grid count-${Math.min(photos.length, 3)}`}>
                {photos.slice(0, 4).map((f, idx) => (
                  <img
                    key={f.foto_id}
                    src={f.url}
                    alt={`${listing.judul_produk} foto ${idx + 1}`}
                    className="adm-photo-thumb"
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="adm-modal-foot split">
          <span className="adm-modal-updated">Terakhir diperbarui {fmtDt(listing.updated_at)} WIB</span>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="adm-btn adm-btn-outline" onClick={onClose}>
              Tutup
            </button>
            <a
              href={`/produk/${encodeURIComponent(listing.product_id)}`}
              target="_blank"
              rel="noreferrer"
              className="adm-btn adm-btn-dark"
              style={{ textDecoration: 'none' }}
            >
              <span>Kunjungi Halaman</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
