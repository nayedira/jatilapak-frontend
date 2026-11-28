import { useEffect, useState } from 'react'
import { Cpu, ExternalLink, X } from 'react-feather'
import {
  ACTION_LABEL,
  STATUS_LABEL,
  moderateReport,
  reportedPrimaryName,
  reporterName,
  shortId,
  summarizeReportsWithAi,
  type AdminReport,
  type AiSummaryData,
  type ModerationAction,
} from '../../lib/api/admin'
import { rejectMockReport } from '../../lib/api/mockAdmin'
import { getProduct, type ProductDetail } from '../../lib/api/products'
import { ApiError } from '../../lib/api/client'

interface Props {
  report: AdminReport | null
  onClose: () => void
  onUpdated: (updated: AdminReport, toastMessage: string) => void
  onUnauthorized: () => void
}

type FollowUpChoice = ModerationAction | 'Reject_Report'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'
const nf = new Intl.NumberFormat('id-ID')
const dtf = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

function fmtDt(iso?: string | null) {
  if (!iso) return '-'
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : dtf.format(d).replace('.', ':')
}

function mapAiError(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.httpStatus === 429) {
      return err.retryAfter
        ? `Batas permintaan Ringkasan AI tercapai (maks 10/jam). Coba lagi dalam ${err.retryAfter} detik.`
        : 'Batas permintaan Ringkasan AI tercapai (maks 10/jam). Silakan coba beberapa saat lagi.'
    }
    if (err.httpStatus === 503) return 'Layanan Gemini AI belum dikonfigurasi di server (503).'
    if (err.httpStatus === 504) return 'Permintaan Ringkasan AI melewati batas waktu 15 detik (504).'
    if (err.httpStatus === 502) return 'Gagal menghubungi layanan Gemini AI di upstream (502).'
    return err.message
  }
  return 'Gagal memuat ringkasan AI. Coba lagi.'
}

export default function ReportDetailModal({ report, onClose, onUpdated, onUnauthorized }: Props) {
  if (!report) return null
  return (
    <ReportDetailDialog
      key={report.report_id}
      report={report}
      onClose={onClose}
      onUpdated={onUpdated}
      onUnauthorized={onUnauthorized}
    />
  )
}

function ReportDetailDialog({
  report,
  onClose,
  onUpdated,
  onUnauthorized,
}: {
  report: AdminReport
  onClose: () => void
  onUpdated: (updated: AdminReport, toastMessage: string) => void
  onUnauthorized: () => void
}) {
  const [showReporterMore, setShowReporterMore] = useState(false)
  const [showReportedMore, setShowReportedMore] = useState(false)
  const [fetchedProduct, setFetchedProduct] = useState<ProductDetail | null>(null)

  const [followUpOpen, setFollowUpOpen] = useState(false)
  const [choice, setChoice] = useState<FollowUpChoice | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [actionErr, setActionErr] = useState('')

  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiData, setAiData] = useState<AiSummaryData | null>(null)

  useEffect(() => {
    if (report.target_type !== 'product' || report.reported_product) return
    const pid = report.reported_product_id ?? report.target_id
    if (!pid) return
    let cancelled = false
    getProduct(pid)
      .then((p) => {
        if (!cancelled) setFetchedProduct(p)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [report])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [submitting, onClose])

  const isClosed = report.status_laporan === 'Resolved' || report.status_laporan === 'Rejected'
  const canDeleteListing = report.target_type === 'product'
  const productTitle = report.reported_product?.judul_produk ?? fetchedProduct?.judul_produk
  const productPrice = report.reported_product?.harga ?? fetchedProduct?.harga
  const productCategory = report.reported_product?.kategori ?? fetchedProduct?.kategori

  async function handleGenerateAi() {
    if (aiLoading) return
    setAiLoading(true)
    setAiError('')
    try {
      const res = await summarizeReportsWithAi({
        target_type: report.target_type,
        target_id: report.target_id,
        limit: 20,
      })
      setAiData(res)
    } catch (err) {
      if (err instanceof ApiError && err.httpStatus === 401) {
        onUnauthorized()
        return
      }
      setAiError(mapAiError(err))
    } finally {
      setAiLoading(false)
    }
  }

  async function handleExecuteAction() {
    if (!choice || submitting) return
    setSubmitting(true)
    setActionErr('')
    try {
      if (choice === 'Reject_Report') {
        if (USE_MOCK) {
          const updated = rejectMockReport(report.report_id)
          if (!updated) throw new Error('Laporan tidak ditemukan')
          onUpdated(updated, 'Laporan ditandai Ditolak tanpa mengubah konten.')
          onClose()
          return
        }
        setActionErr(
          'Endpoint penolakan laporan (Rejected) belum tersedia di kontrak OpenAPI v1.7.0. Backend saat ini hanya mendukung aksi Delete_Listing dan Block_User.',
        )
        return
      }

      const updated = await moderateReport(report.report_id, choice)
      const merged: AdminReport = {
        ...report,
        ...updated,
      }
      onUpdated(
        merged,
        choice === 'Delete_Listing'
          ? 'Listing berhasil dihapus (soft delete) dan laporan diselesaikan.'
          : 'Akun terlapor berhasil diblokir permanen dan laporan diselesaikan.',
      )
      onClose()
    } catch (err) {
      if (err instanceof ApiError && err.httpStatus === 401) {
        onUnauthorized()
        return
      }
      setActionErr(err instanceof ApiError ? err.message : 'Gagal mengeksekusi tindakan moderasi.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="adm-modal-backdrop" role="presentation" onClick={() => !submitting && onClose()}>
      <div
        className="adm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adm-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="adm-modal-head">
          <div>
            <h2 id="adm-detail-title">Detail Laporan</h2>
            <p className="adm-modal-id">
              ID Laporan: <strong>{report.display_code ?? shortId(report.report_id)}</strong> · UUID:{' '}
              <code>{report.report_id}</code>
            </p>
          </div>
          <button
            type="button"
            className="adm-icon-circle"
            aria-label="Tutup modal"
            disabled={submitting}
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="adm-modal-grid">
          <div className="adm-info-box">
            <h3>Pelapor</h3>
            <div className="adm-kv">
              <span>Nama</span>
              <strong>{reporterName(report)}</strong>
            </div>
            <div className="adm-kv">
              <span>NPM</span>
              <strong>{report.reporter?.npm ?? '-'}</strong>
            </div>
            <div className="adm-kv">
              <span>Email Kampus</span>
              <strong>{report.reporter?.email_kampus ?? '-'}</strong>
            </div>
            {showReporterMore && (
              <>
                <div className="adm-kv">
                  <span>Fakultas / Program Studi</span>
                  <strong>
                    {[report.reporter?.fakultas, report.reporter?.program_studi].filter(Boolean).join(' · ') || '-'}
                  </strong>
                </div>
                <div className="adm-kv">
                  <span>User ID</span>
                  <strong>{report.reporter_user_id}</strong>
                </div>
              </>
            )}
            <div style={{ marginTop: 4 }}>
              <button
                type="button"
                className="adm-btn adm-btn-dark adm-btn-sm"
                onClick={() => setShowReporterMore((v) => !v)}
              >
                {showReporterMore ? 'Sembunyikan' : 'Selengkapnya'}
              </button>
            </div>
          </div>

          <div className="adm-info-box">
            <h3>Terlapor ({report.target_type === 'product' ? 'Listing Produk' : 'Akun Pengguna'})</h3>
            <div className="adm-kv">
              <span>Nama</span>
              <strong>{reportedPrimaryName(report)}</strong>
            </div>
            <div className="adm-kv">
              <span>{report.target_type === 'product' ? 'Produk Terlapor' : 'NPM'}</span>
              <strong>
                {report.target_type === 'product'
                  ? productTitle ?? `Produk ${shortId(report.reported_product_id ?? report.target_id)}`
                  : report.reported_user?.npm ?? '-'}
              </strong>
            </div>
            <div className="adm-kv">
              <span>{report.target_type === 'product' && productPrice != null ? 'Harga / Kategori' : 'Email Kampus'}</span>
              <strong>
                {report.target_type === 'product' && productPrice != null
                  ? `Rp ${nf.format(productPrice)}${productCategory ? ` · ${productCategory}` : ''}`
                  : report.reported_user?.email_kampus ?? '-'}
              </strong>
            </div>
            {showReportedMore && (
              <>
                {report.reported_user?.npm && (
                  <div className="adm-kv">
                    <span>NPM &amp; Fakultas Terlapor</span>
                    <strong>
                      {report.reported_user.npm}
                      {report.reported_user.fakultas ? ` · ${report.reported_user.fakultas}` : ''}
                    </strong>
                  </div>
                )}
                {report.reported_user?.email_kampus && report.target_type === 'product' && (
                  <div className="adm-kv">
                    <span>Email Pemilik Listing</span>
                    <strong>{report.reported_user.email_kampus}</strong>
                  </div>
                )}
                <div className="adm-kv">
                  <span>Target ID</span>
                  <strong>{report.target_id}</strong>
                </div>
              </>
            )}
            <div style={{ marginTop: 4 }}>
              <button
                type="button"
                className="adm-btn adm-btn-dark adm-btn-sm"
                onClick={() => setShowReportedMore((v) => !v)}
              >
                {showReportedMore ? 'Sembunyikan' : 'Selengkapnya'}
              </button>
            </div>
          </div>
        </div>

        <div className="adm-modal-grid">
          <div className="adm-info-box">
            <h3>Detail Laporan</h3>
            <div className="adm-kv">
              <span>Tanggal Laporan</span>
              <strong>{fmtDt(report.tanggal_laporan)} WIB</strong>
            </div>
            <div className="adm-kv">
              <span>Kategori Pelanggaran</span>
              <div>
                <span className="adm-badge cat-penipuan">{report.alasan}</span>
              </div>
            </div>
            <div className="adm-kv">
              <span>Status Laporan</span>
              <div>
                <span className={`adm-badge st-${report.status_laporan.toLowerCase()}`}>
                  {STATUS_LABEL[report.status_laporan]}
                </span>
              </div>
            </div>
            {report.action_taken && (
              <div className="adm-kv">
                <span>Tindakan Moderasi</span>
                <strong>
                  {ACTION_LABEL[report.action_taken]} · {fmtDt(report.executed_at)}
                </strong>
              </div>
            )}
          </div>

          <div className="adm-info-box">
            <h3>Bukti Pelanggaran</h3>
            <div className="adm-kv">
              <span>Deskripsi</span>
              <strong style={{ fontWeight: 400, lineHeight: 1.5 }}>{report.deskripsi_laporan}</strong>
            </div>
            <div className="adm-kv">
              <span>Foto Bukti</span>
              {report.bukti_foto_url ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                  <img
                    src={report.bukti_foto_url}
                    alt={`Bukti pelanggaran laporan ${report.display_code ?? shortId(report.report_id)}`}
                    className="adm-proof-img"
                  />
                  {report.bukti_foto_url.startsWith('http') && (
                    <a
                      href={report.bukti_foto_url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.78rem' }}
                    >
                      Buka gambar penuh <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              ) : (
                <span style={{ fontStyle: 'italic' }}>Tidak ada lampiran foto bukti.</span>
              )}
            </div>
          </div>
        </div>

        <div className="adm-info-box" style={{ background: '#f7fbfb' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <div>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Cpu size={16} color="var(--color-teal-dark)" />
                Ringkasan Pola Laporan AI (Gemini)
              </h3>
              <span style={{ fontSize: '0.76rem', color: 'var(--color-muted)' }}>
                Analisis seluruh laporan pada target yang sama sebelum mengambil keputusan moderasi.
              </span>
            </div>
            <button
              type="button"
              className="adm-btn adm-btn-outline adm-btn-sm"
              disabled={aiLoading}
              onClick={handleGenerateAi}
            >
              <Cpu size={14} />
              <span>{aiLoading ? 'Menganalisis...' : aiData ? 'Perbarui Ringkasan AI' : 'Ringkas dengan AI'}</span>
            </button>
          </div>

          {aiError && (
            <div className="alert error" role="alert" style={{ margin: '6px 0 0' }}>
              {aiError}
            </div>
          )}

          {aiData && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 6 }}>
              <p className="adm-ai-summary-text">{aiData.summary_text}</p>
              <div className="adm-ai-cols">
                <div className="adm-ai-box">
                  <h4>Pola Keluhan</h4>
                  <ul>
                    {aiData.patterns.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div className="adm-ai-box">
                  <h4>Rekomendasi Aksi</h4>
                  <ul>
                    {aiData.recommended_actions.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="adm-ai-meta">
                <span>Model: <strong>{aiData.model}</strong></span>
                <span>Dihasilkan: {fmtDt(aiData.generated_at)} WIB</span>
              </div>
            </div>
          )}
        </div>

        {followUpOpen && !isClosed && (
          <div className="adm-action-panel" aria-label="Pilih tindakan moderasi">
            <h3>Pilih Tindakan Moderasi</h3>
            <div className="adm-action-choices">
              <button
                type="button"
                className={`adm-action-choice${choice === 'Delete_Listing' ? ' selected' : ''}`}
                disabled={!canDeleteListing || submitting}
                onClick={() => setChoice('Delete_Listing')}
              >
                <strong>Hapus Listing</strong>
                <span>
                  {canDeleteListing
                    ? 'Menyembunyikan produk dari katalog (soft delete) & menandai laporan selesai.'
                    : 'Hanya berlaku untuk laporan bertipe produk.'}
                </span>
              </button>

              <button
                type="button"
                className={`adm-action-choice${choice === 'Block_User' ? ' selected' : ''}`}
                disabled={submitting}
                onClick={() => setChoice('Block_User')}
              >
                <strong>Blokir Akun Permanen</strong>
                <span>Mencabut akses login pengguna terlapor dan menandai laporan selesai.</span>
              </button>

              <button
                type="button"
                className={`adm-action-choice${choice === 'Reject_Report' ? ' selected' : ''}`}
                disabled={submitting}
                onClick={() => setChoice('Reject_Report')}
              >
                <strong>Tolak Laporan</strong>
                <span>Laporan tidak terbukti melanggar; status diubah ke Ditolak tanpa ubah konten.</span>
              </button>
            </div>

            {actionErr && (
              <div className="alert error" role="alert" style={{ margin: 0 }}>
                {actionErr}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="adm-btn adm-btn-outline"
                disabled={submitting}
                onClick={() => {
                  setFollowUpOpen(false)
                  setChoice(null)
                  setActionErr('')
                }}
              >
                Batal
              </button>
              <button
                type="button"
                className="adm-btn adm-btn-primary"
                disabled={!choice || submitting}
                onClick={handleExecuteAction}
              >
                {submitting ? 'Memproses...' : 'Konfirmasi & Eksekusi'}
              </button>
            </div>
          </div>
        )}

        <div className="adm-modal-foot">
          <button type="button" className="adm-btn adm-btn-outline" disabled={submitting} onClick={onClose}>
            Tutup
          </button>
          {!isClosed && !followUpOpen && (
            <button type="button" className="adm-btn adm-btn-dark" onClick={() => setFollowUpOpen(true)}>
              Tindak Lanjut
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
