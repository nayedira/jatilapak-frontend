import { useRef, useState } from 'react'
import { Flag, Image as ImageIcon, X } from 'react-feather'
import { ApiError } from '../lib/api/client'
import { createReport, REPORT_REASONS, type ReportReason } from '../lib/api/chat'
import { uploadImage, validateImage } from '../lib/api/profile'
import Button from './Button'

interface Props {
  open: boolean
  targetType: 'user' | 'product'
  targetId: string
  onClose: () => void
  onDone: (message: string) => void
}

export default function ReportModal(props: Props) {
  if (!props.open) return null
  return <ReportModalBody {...props} />
}

function ReportModalBody({ targetType, targetId, onClose, onDone }: Props) {
  const [reason, setReason] = useState<ReportReason | ''>('')
  const [text, setText] = useState('')
  const [evidenceUrl, setEvidenceUrl] = useState('')
  const [evidenceName, setEvidenceName] = useState('')
  const [uploading, setUploading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  async function onPickFile(file?: File) {
    if (!file) return
    const msg = validateImage(file)
    if (msg) {
      setError(msg)
      return
    }
    setUploading(true)
    setError('')
    try {
      const uploaded = await uploadImage(file, 'report')
      setEvidenceUrl(uploaded.url)
      setEvidenceName(file.name)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Gagal mengunggah bukti foto. Coba lagi.')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function submit() {
    if (!reason || busy || uploading) return
    setBusy(true)
    setError('')
    try {
      // Kontrak mewajibkan deskripsi (min 1 karakter); desain menyebutnya opsional.
      await createReport(targetType, targetId, reason, text.trim() || reason, evidenceUrl || undefined)
      onClose()
      onDone('Laporanmu sudah dikirim ke tim moderasi.')
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Gagal mengirim laporan. Coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="layer">
      <div className="layer-overlay" onClick={onClose} />
      <section className="modal" role="dialog" aria-modal="true" aria-label="Laporkan">
        <div className="modal-head top">
          <span className="badge-sq"><Flag size={20} color="#fff" /></span>
          <div style={{ flex: 1 }}>
            <h2 className="modal-title">Laporkan</h2>
            <p className="modal-sub">Laporanmu bersifat rahasia dan akan ditinjau tim keamanan kampus.</p>
          </div>
          <button className="close-dot" aria-label="Tutup" onClick={onClose}><X size={16} color="#fff" strokeWidth={2.5} /></button>
        </div>

        <h3 className="modal-h3">Pilih alasan</h3>
        <div className="reason-row" role="radiogroup" aria-label="Alasan laporan">
          {REPORT_REASONS.map((r) => (
            <button key={r} type="button" role="radio" aria-checked={reason === r}
              className={`reason${reason === r ? ' on' : ''}`} onClick={() => setReason(r)}>
              <span className="check" aria-hidden="true">{reason === r ? '✓' : ''}</span>
              {r}
            </button>
          ))}
        </div>

        <div className="textarea-box short">
          <textarea placeholder="Jelaskan lebih lanjut (opsional)" maxLength={300}
            value={text} onChange={(e) => setText(e.target.value)} aria-label="Detail laporan" />
          <span>{text.length}/300</span>
        </div>

        <div style={{ marginTop: 10 }}>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={(e) => onPickFile(e.target.files?.[0])}
          />
          {evidenceUrl ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '8px 10px', borderRadius: 10, background: '#f5f5f5', fontSize: 13 }}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                Bukti: {evidenceName || 'Foto terunggah'}
              </span>
              <button
                type="button"
                className="icon-plain"
                aria-label="Hapus bukti foto"
                onClick={() => { setEvidenceUrl(''); setEvidenceName('') }}
                style={{ fontSize: 12, color: '#C1082E', fontWeight: 600 }}
              >
                Hapus
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn outline"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '8px 12px', fontSize: 13 }}
            >
              <ImageIcon size={16} />
              {uploading ? 'Mengunggah bukti...' : 'Lampirkan Bukti Foto (opsional, maks 2 MB)'}
            </button>
          )}
        </div>
        {error && <p className="field-error" role="alert">{error}</p>}

        <div className="modal-actions">
          <Button variant="outline" type="button" onClick={onClose}>Batalkan</Button>
          <Button type="button" disabled={!reason || uploading} loading={busy} onClick={submit}>Kirim Laporan</Button>
        </div>
      </section>
    </div>
  )
}