import { useEffect } from 'react'
import { Star } from 'react-feather'
import { useCategories } from '../hooks/useCategories'

interface Props {
  open: boolean
  selected: string
  onSelect: (c: string | null) => void
  onClose: () => void
}

export default function CategoryDrawer({ open, selected, onSelect, onClose }: Props) {
  const { items, loading, error, reload } = useCategories()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="layer">
      <div className="layer-overlay" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Kategori">
        <div className="drawer-head">
          <span>Cari berdasarkan</span>
          <strong>Kategori</strong>
        </div>
        <button className="drawer-item" aria-current={selected === '' ? 'true' : undefined} onClick={() => onSelect(null)}>
          <Star size={20} color="#110E0F" strokeWidth={2} /> Semua
        </button>

        {loading && items.length === 0 && <div className="skeleton" style={{ height: 48, margin: '8px 16px' }} />}
        {error && (
          <div style={{ padding: '8px 16px' }}>
            <p className="field-error" role="alert">{error}</p>
            <button className="link-btn" onClick={reload}>Coba lagi</button>
          </div>
        )}
        {items.map((c) => (
          <button key={c.nama} className="drawer-item" title={c.deskripsi}
            aria-current={selected === c.nama ? 'true' : undefined} onClick={() => onSelect(c.nama)}>
            <Star size={20} color="#110E0F" strokeWidth={2} /> {c.nama}
          </button>
        ))}
      </aside>
    </div>
  )
}