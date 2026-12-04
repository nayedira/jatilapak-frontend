import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ExternalLink, MapPin, Search, X } from 'react-feather'
import { listMeetingPoints, type MeetingPoint } from '../lib/api/products'
import { ApiError } from '../lib/api/client'
import Button from './Button'
import CodMap from './CodMap'

interface Props {
  open: boolean
  busy: boolean
  onClose: () => void
  onConfirm: (pointId: string) => void
}

export default function CodSheet({ open, busy, onClose, onConfirm }: Props) {
  const [selectedId, setSelectedId] = useState('')
  const [q, setQ] = useState('')

  const mpQuery = useQuery<MeetingPoint[]>({
    queryKey: ['meeting-points'],
    enabled: open,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const m = await listMeetingPoints()
      return Array.isArray(m) ? m : m.items ?? []
    },
  })

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const points = useMemo(() => mpQuery.data ?? [], [mpQuery.data])
  const selected = selectedId || points[0]?.location_id || ''
  const shown = useMemo(
    () => points.filter((p) => p.nama_titik_temu.toLowerCase().includes(q.trim().toLowerCase())),
    [points, q],
  )
  const chosen = points.find((p) => p.location_id === selected)
  const mapsUrl = chosen
    ? `https://www.google.com/maps/search/?api=1&query=${chosen.latitude},${chosen.longitude}`
    : undefined

  const loading = mpQuery.isPending
  const error = mpQuery.error
    ? (mpQuery.error instanceof ApiError ? mpQuery.error.message : 'Gagal memuat titik temu.')
    : ''

  if (!open) return null
  return (
    <div className="layer">
      <div className="layer-overlay" onClick={onClose} />
      <section className="sheet tall" role="dialog" aria-modal="true" aria-label="Pilih titik temu COD">
        <div className="sheet-grab" aria-hidden="true" />
        <div className="sheet-head">
          <div>
            <h2 className="sheet-title big">Pilih Titik Temu COD</h2>
            <p className="sheet-sub">Pilih area ramai dan mudah ditemukan</p>
          </div>
          <button className="close-dot" aria-label="Tutup" onClick={onClose}><X size={18} color="#fff" strokeWidth={2.5} /></button>
        </div>

        <div className="pill-search">
          <input placeholder="Cari..." aria-label="Cari lokasi" value={q} onChange={(e) => setQ(e.target.value)} />
          <Search size={16} color="#737373" />
        </div>

        <CodMap
          className="compact"
          points={shown.length > 0 ? shown : points}
          selectedId={selected}
          onSelect={setSelectedId}
          height={168}
          interactive
          accent="red"
          chipText={chosen ? chosen.nama_titik_temu : 'Sekitar kampus · radius 600 m'}
        />

        <div className="cod-options" role="radiogroup" aria-label="Titik temu">
          {loading && <div className="skeleton" style={{ height: 64 }} />}
          {error && <p className="field-error" role="alert">{error}</p>}
          {!loading && !error && shown.length === 0 && <p className="empty">Lokasi tidak ditemukan.</p>}
          {shown.map((p) => (
            <button key={p.location_id} role="radio" aria-checked={selected === p.location_id}
              className="cod-option" onClick={() => setSelectedId(p.location_id)}>
              <span className="avatar"><MapPin size={20} color="#110E0F" /></span>
              <span className="cod-option-text">
                <strong>{p.nama_titik_temu}</strong>
                {p.pin_point_notes && <small>{p.pin_point_notes}</small>}
              </span>
              <span className={`radio${selected === p.location_id ? ' on' : ''}`} aria-hidden="true" />
            </button>
          ))}
        </div>

        <Button disabled={!selected} loading={busy} onClick={() => onConfirm(selected)}>Konfirmasi Titik</Button>
        {mapsUrl && (
          <a className="gmaps-link" href={mapsUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={14} color="#110E0F" /> Buka di Google Maps
          </a>
        )}
      </section>
    </div>
  )
}
