import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Cpu, Eye, RefreshCw } from 'react-feather'
import {
  getReportAiSummary,
  listReportAiSummaries,
  reportedTargetLabel,
  shortId,
  summarizeReportsWithAi,
  type AdminReport,
  type AiSummaryData,
  type ReportTargetType,
} from '../../lib/api/admin'
import { ApiError } from '../../lib/api/client'

interface Props {
  reports: AdminReport[]
  onOpenReport: (report: AdminReport) => void
  onUnauthorized: () => void
}

interface TargetGroup {
  key: string
  targetType: ReportTargetType
  targetId: string
  label: string
  count: number
  latestReport: AdminReport
}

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

export default function AiSummaryPanel({ reports, onOpenReport, onUnauthorized }: Props) {
  const groups = useMemo<TargetGroup[]>(() => {
    const map = new Map<string, TargetGroup>()
    for (const r of reports) {
      const key = `${r.target_type}:${r.target_id}`
      const existing = map.get(key)
      if (!existing) {
        map.set(key, {
          key,
          targetType: r.target_type,
          targetId: r.target_id,
          label: `${r.target_type === 'product' ? 'Produk' : 'Akun'}: ${reportedTargetLabel(r)}`,
          count: 1,
          latestReport: r,
        })
      } else {
        existing.count += 1
        if (+new Date(r.tanggal_laporan) > +new Date(existing.latestReport.tanggal_laporan)) {
          existing.latestReport = r
        }
      }
    }
    return [...map.values()].sort((a, b) => b.count - a.count)
  }, [reports])

  const [selectedKey, setSelectedKey] = useState('')
  const [limit, setLimit] = useState(20)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ target: TargetGroup; data: AiSummaryData } | null>(null)
  const [savedList, setSavedList] = useState<AiSummaryData[]>([])

  const activeKey = selectedKey && groups.some((g) => g.key === selectedKey) ? selectedKey : (groups[0]?.key ?? '')
  const activeGroup = groups.find((g) => g.key === activeKey) ?? null

  // Muat daftar target yang sudah punya ringkasan tersimpan (tidak memanggil Gemini).
  useEffect(() => {
    let cancelled = false
    listReportAiSummaries({ page: 1, limit: 20 })
      .then((res) => { if (!cancelled) setSavedList(res.items ?? []) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  // Muat ringkasan tersimpan untuk target aktif tanpa memanggil Gemini (404 = belum ada).
  useEffect(() => {
    if (!activeGroup) return
    let cancelled = false
    getReportAiSummary(activeGroup.targetType, activeGroup.targetId)
      .then((data) => {
        if (!cancelled) {
          setError('')
          setResult({ target: activeGroup, data: { ...data, cached: true } })
        }
      })
      .catch((err) => {
        if (cancelled) return
        if (err instanceof ApiError && err.httpStatus === 401) {
          onUnauthorized()
          return
        }
        setError('')
        setResult(null)
      })
    return () => { cancelled = true }
  }, [activeGroup, onUnauthorized])

  async function handleSummarize(force = false) {
    if (!activeGroup || loading) return
    if (force && !window.confirm('Generate ulang akan menimpa ringkasan AI lama dan memakai kuota Gemini. Lanjutkan?')) {
      return
    }
    setLoading(true)
    setError('')
    try {
      const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20))
      const data = await summarizeReportsWithAi({
        target_type: activeGroup.targetType,
        target_id: activeGroup.targetId,
        limit: safeLimit,
        force,
      })
      setResult({ target: activeGroup, data })
      listReportAiSummaries({ page: 1, limit: 20 })
        .then((res) => setSavedList(res.items ?? []))
        .catch(() => {})
    } catch (err) {
      if (err instanceof ApiError && err.httpStatus === 401) {
        onUnauthorized()
        return
      }
      if (err instanceof ApiError) {
        if (err.httpStatus === 429) {
          setError(
            err.retryAfter
              ? `Batas permintaan AI tercapai (10/jam). Coba lagi dalam ${err.retryAfter} detik.`
              : 'Batas permintaan AI tercapai (maks 10/jam per admin).',
          )
        } else if (err.httpStatus === 503) {
          setError('AI belum dikonfigurasi di backend (GEMINI_API_KEY kosong).')
        } else if (err.httpStatus === 504) {
          setError('Ringkasan AI melewati batas waktu 15 detik (504). Silakan coba lagi.')
        } else if (err.httpStatus === 502) {
          setError('Layanan Gemini AI gagal merespons (502 Bad Gateway).')
        } else {
          setError(err.message)
        }
      } else {
        setError('Gagal mengambil ringkasan laporan AI. Coba lagi.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="adm-card" aria-label="Ringkasan Laporan AI">
      <div className="adm-section-head">
        <div>
          <h2 className="adm-section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Cpu size={18} color="var(--color-primary)" />
            Ringkasan Laporan AI
          </h2>
          <p className="adm-section-sub">
            Agregasi pola keluhan berbagai laporan pada target yang sama menggunakan Gemini AI (batas 10 permintaan/jam).
          </p>
        </div>
      </div>

      <div className="adm-ai-controls">
        <div className="adm-ai-field">
          <label htmlFor="adm-ai-target">Target Pelaporan (dikelompokkan otomatis)</label>
          <select
            id="adm-ai-target"
            className="input"
            value={activeKey}
            disabled={groups.length === 0 || loading}
            onChange={(e) => setSelectedKey(e.target.value)}
          >
            {groups.length === 0 ? (
              <option value="">Belum ada target laporan</option>
            ) : (
              groups.map((g) => (
                <option key={g.key} value={g.key}>
                  {g.label} ({g.count} laporan)
                </option>
              ))
            )}
          </select>
        </div>

        <div className="adm-ai-field small">
          <label htmlFor="adm-ai-limit">Batas Laporan</label>
          <input
            id="adm-ai-limit"
            type="number"
            min={1}
            max={100}
            className="input"
            value={limit}
            disabled={loading}
            onChange={(e) => setLimit(Number(e.target.value))}
          />
        </div>

        <button
          type="button"
          className="adm-btn adm-btn-primary"
          style={{ height: 42, padding: '0 20px' }}
          disabled={!activeGroup || loading}
          onClick={() => handleSummarize(false)}
        >
          <Cpu size={16} />
          <span>{loading ? 'Meringkas via Gemini...' : 'Ringkas dengan AI'}</span>
        </button>

        {result && (
          <button
            type="button"
            className="adm-btn adm-btn-dark"
            style={{ height: 42, padding: '0 16px' }}
            disabled={!activeGroup || loading}
            onClick={() => handleSummarize(true)}
          >
            <RefreshCw size={15} />
            <span>Generate Ulang</span>
          </button>
        )}
      </div>

      {error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}

      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="skeleton" style={{ height: 72 }} />
          <div className="adm-ai-cols">
            <div className="skeleton" style={{ height: 110 }} />
            <div className="skeleton" style={{ height: 110 }} />
          </div>
        </div>
      )}

      {!loading && result && (
        <div className="adm-ai-result">
          <div className="adm-ai-meta">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span>
                Target dianalisis: <strong>{result.target.label}</strong> (
                {result.data.source_report_count ?? result.target.count} laporan)
              </span>
              {result.data.cached && (
                <span className="adm-badge" style={{ background: '#e5e7eb', color: '#111827' }}>
                  Ringkasan tersimpan
                </span>
              )}
              {result.data.stale && (
                <span
                  className="adm-badge"
                  style={{ background: '#fef3c7', color: '#92400e', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                >
                  <AlertTriangle size={12} />
                  Data berubah — pertimbangkan generate ulang
                </span>
              )}
            </span>
            <span>
              Model: <strong>{result.data.model}</strong> · {fmtDt(result.data.generated_at)} WIB
            </span>
          </div>

          <p className="adm-ai-summary-text">{result.data.summary_text}</p>

          <div className="adm-ai-cols">
            <div className="adm-ai-box">
              <h4>Pola Keluhan Terdeteksi</h4>
              <ul>
                {result.data.patterns.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>

            <div className="adm-ai-box">
              <h4>Rekomendasi Aksi Moderasi</h4>
              <ul>
                {result.data.recommended_actions.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="adm-btn adm-btn-dark adm-btn-sm"
              onClick={() => onOpenReport(result.target.latestReport)}
            >
              <Eye size={14} />
              <span>Buka Detail Laporan Terkait</span>
            </button>
          </div>
        </div>
      )}

      {!loading && !result && !error && (
        <div className="adm-ai-empty">
          Pilih target akun atau produk di atas, lalu tekan <strong>Ringkas dengan AI</strong> untuk melihat pola
          keluhan dan rekomendasi tindakan moderasi dari Gemini.
        </div>
      )}

      {savedList.length > 0 && (
        <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--border-color, #e5e7eb)' }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: '#4b5563' }}>
            Riwayat Ringkasan Tersimpan ({savedList.length})
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {savedList.map((item, idx) => {
              const key = item.target_type && item.target_id ? `${item.target_type}:${item.target_id}` : ''
              const matched = key ? groups.find((g) => g.key === key) : undefined
              const label = matched
                ? matched.label
                : `${item.target_type === 'product' ? 'Produk' : 'Akun'} ${shortId(item.target_id)}`
              const isSelected = !!key && key === activeKey
              return (
                <button
                  key={key || idx}
                  type="button"
                  className={`adm-btn adm-btn-sm ${isSelected ? 'adm-btn-primary' : 'adm-btn-dark'}`}
                  disabled={!matched || loading}
                  onClick={() => { if (matched) setSelectedKey(matched.key) }}
                  title={`Dibuat ${fmtDt(item.generated_at)} WIB (${item.source_report_count ?? '-'} laporan)`}
                >
                  <span>{label}</span>
                  <span style={{ opacity: 0.75, fontSize: 11 }}>· {fmtDt(item.generated_at)}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
