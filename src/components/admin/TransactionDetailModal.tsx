import { useEffect } from 'react'
import { ExternalLink, MapPin, Star, X } from 'react-feather'
import type { AdminTransaction } from '../../lib/api/admin'

interface Props {
  transaction: AdminTransaction | null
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

export default function TransactionDetailModal({ transaction, onClose }: Props) {
  useEffect(() => {
    if (!transaction) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [transaction, onClose])

  if (!transaction) return null

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${transaction.latitude},${transaction.longitude}`

  return (
    <div className="adm-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="adm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adm-tx-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="adm-modal-head">
          <div>
            <h2 id="adm-tx-title">Detail Transaksi</h2>
            <p className="adm-modal-id">
              ID Transaksi: <strong>{transaction.transaction_id}</strong> · Selesai {fmtDt(transaction.tanggal_selesai)}{' '}
              WIB
            </p>
          </div>
          <button type="button" className="adm-icon-circle" aria-label="Tutup modal" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="adm-modal-grid">
          <div className="adm-info-box">
            <h3>Penjual</h3>
            <div className="adm-kv">
              <span>Nama</span>
              <strong>{transaction.penjual.nama_lengkap}</strong>
            </div>
            <div className="adm-kv">
              <span>NPM &amp; Fakultas</span>
              <strong>
                {transaction.penjual.npm} · {transaction.penjual.fakultas} ({transaction.penjual.program_studi})
              </strong>
            </div>
            <div className="adm-kv">
              <span>Email Kampus</span>
              <strong>{transaction.penjual.email_kampus}</strong>
            </div>
          </div>

          <div className="adm-info-box">
            <h3>Pembeli</h3>
            <div className="adm-kv">
              <span>Nama</span>
              <strong>{transaction.pembeli.nama_lengkap}</strong>
            </div>
            <div className="adm-kv">
              <span>NPM &amp; Fakultas</span>
              <strong>
                {transaction.pembeli.npm} · {transaction.pembeli.fakultas} ({transaction.pembeli.program_studi})
              </strong>
            </div>
            <div className="adm-kv">
              <span>Email Kampus</span>
              <strong>{transaction.pembeli.email_kampus}</strong>
            </div>
          </div>
        </div>

        <div className="adm-modal-grid">
          <div className="adm-info-box">
            <h3>Informasi Barang</h3>
            <div className="adm-kv">
              <span>Nama Barang</span>
              <strong>{transaction.nama_barang}</strong>
            </div>
            <div className="adm-kv">
              <span>Kategori &amp; Kondisi</span>
              <strong>
                {transaction.kategori} · {transaction.kondisi_barang === 'New' ? 'Baru' : 'Bekas'}
              </strong>
            </div>
            <div className="adm-kv">
              <span>Nominal COD</span>
              <strong style={{ color: 'var(--color-primary)', fontSize: '1.05rem' }}>
                Rp {nf.format(transaction.nominal)}
              </strong>
            </div>
            <div className="adm-kv">
              <span>Status Transaksi</span>
              <div>
                <span className="adm-badge st-resolved">{transaction.status}</span>
              </div>
            </div>
          </div>

          <div className="adm-info-box">
            <h3>Titik Temu COD &amp; Ulasan</h3>
            <div className="adm-kv">
              <span>Lokasi Disepakati</span>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <MapPin size={14} color="var(--color-teal)" />
                {transaction.titik_cod}
              </strong>
              {transaction.catatan_cod && <span style={{ marginTop: 2 }}>{transaction.catatan_cod}</span>}
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: '0.78rem',
                  marginTop: 4,
                  width: 'fit-content',
                }}
              >
                Buka di Google Maps <ExternalLink size={12} />
              </a>
            </div>

            <div className="adm-kv" style={{ marginTop: 4 }}>
              <span>Rating Transaksi</span>
              {transaction.rating != null ? (
                <strong className="adm-rating-val">
                  {transaction.rating.toFixed(1)} <Star size={14} fill="#eab308" color="#eab308" />
                </strong>
              ) : (
                <span style={{ fontStyle: 'italic' }}>Belum ada ulasan</span>
              )}
            </div>

            {transaction.ulasan && (
              <div className="adm-kv">
                <span>Ulasan</span>
                <strong style={{ fontWeight: 400, lineHeight: 1.45 }}>&ldquo;{transaction.ulasan}&rdquo;</strong>
              </div>
            )}
          </div>
        </div>

        <div className="adm-modal-foot">
          <button type="button" className="adm-btn adm-btn-dark" onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}
