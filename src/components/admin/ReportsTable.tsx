import { useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, Download, RefreshCw, Search } from 'react-feather'
import {
  REPORT_STATUSES,
  STATUS_LABEL,
  reportedPrimaryName,
  reporterName,
  shortId,
  type AdminReport,
  type ReportReason,
  type ReportStatus,
} from '../../lib/api/admin'
import { downloadCsv } from '../../lib/csv'

interface Props {
  title?: string
  reports: AdminReport[]
  loading: boolean
  error: string
  defaultRowsPerPage?: number
  initialSearch?: string
  initialStatus?: ReportStatus | ''
  onSelectReport: (report: AdminReport) => void
  onRetry?: () => void
}

type SortField = 'id' | 'reporter' | 'reported' | 'date' | 'reason' | 'status'
type SortDir = 'asc' | 'desc'

const dtf = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

function fmtDateTime(iso: string) {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : dtf.format(d).replace('.', ':')
}

function toIsoDate(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function categoryBadgeClass(reason: ReportReason) {
  switch (reason) {
    case 'Penipuan':
      return 'adm-badge cat-penipuan'
    case 'Akun Fiktif':
      return 'adm-badge cat-fiktif'
    case 'Barang Terlarang':
      return 'adm-badge cat-terlarang'
    default:
      return 'adm-badge cat-spam'
  }
}

function statusBadgeClass(status: ReportStatus) {
  switch (status) {
    case 'Pending':
      return 'adm-badge st-pending'
    case 'Reviewed':
      return 'adm-badge st-reviewed'
    case 'Resolved':
      return 'adm-badge st-resolved'
    case 'Rejected':
      return 'adm-badge st-rejected'
  }
}

export default function ReportsTable({
  title = 'Laporan Aktif',
  reports,
  loading,
  error,
  defaultRowsPerPage = 8,
  initialSearch = '',
  initialStatus = '',
  onSelectReport,
  onRetry,
}: Props) {
  const [rowsPerPage, setRowsPerPage] = useState(defaultRowsPerPage)
  const [search, setSearch] = useState(initialSearch)
  const [statusFilter, setStatusFilter] = useState<ReportStatus | ''>(initialStatus)
  const [dateFilter, setDateFilter] = useState('')
  const [sortField, setSortField] = useState<SortField>('date')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = reports.filter((r) => {
      if (statusFilter && r.status_laporan !== statusFilter) return false
      if (dateFilter && toIsoDate(r.tanggal_laporan) !== dateFilter) return false
      if (!q) return true
      const hay = [
        r.display_code ?? shortId(r.report_id),
        r.report_id,
        reporterName(r),
        r.reporter?.npm ?? '',
        reportedPrimaryName(r),
        r.reported_product?.judul_produk ?? '',
        r.reported_user?.npm ?? '',
        r.alasan,
        STATUS_LABEL[r.status_laporan],
        r.deskripsi_laporan,
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })

    const dir = sortDir === 'asc' ? 1 : -1
    return [...list].sort((a, b) => {
      switch (sortField) {
        case 'id':
          return (a.display_code ?? a.report_id).localeCompare(b.display_code ?? b.report_id) * dir
        case 'reporter':
          return reporterName(a).localeCompare(reporterName(b)) * dir
        case 'reported':
          return reportedPrimaryName(a).localeCompare(reportedPrimaryName(b)) * dir
        case 'reason':
          return a.alasan.localeCompare(b.alasan) * dir
        case 'status':
          return a.status_laporan.localeCompare(b.status_laporan) * dir
        case 'date':
        default:
          return (+new Date(a.tanggal_laporan) - +new Date(b.tanggal_laporan)) * dir
      }
    })
  }, [reports, search, statusFilter, dateFilter, sortField, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage))
  const safePage = Math.min(page, totalPages)
  const startIdx = (safePage - 1) * rowsPerPage
  const visible = filtered.slice(startIdx, startIdx + rowsPerPage)

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir(field === 'date' ? 'desc' : 'asc')
    }
    setPage(1)
  }

  function renderSortIcon(field: SortField) {
    if (sortField !== field) return <ChevronDown size={13} opacity={0.35} />
    return sortDir === 'asc' ? <ChevronUp size={13} /> : <ChevronDown size={13} />
  }

  function handleExportCsv() {
    const today = new Date().toISOString().slice(0, 10)
    downloadCsv(
      `laporan-jatilapak-${today}.csv`,
      [
        'ID Laporan',
        'UUID Laporan',
        'Pelapor',
        'NPM Pelapor',
        'Terlapor',
        'Tipe Target',
        'Produk Terkait',
        'Tanggal',
        'Kategori',
        'Status',
        'Aksi Moderasi',
        'Deskripsi',
      ],
      filtered.map((r) => [
        r.display_code ?? shortId(r.report_id),
        r.report_id,
        reporterName(r),
        r.reporter?.npm ?? '-',
        reportedPrimaryName(r),
        r.target_type,
        r.reported_product?.judul_produk ?? '-',
        fmtDateTime(r.tanggal_laporan),
        r.alasan,
        STATUS_LABEL[r.status_laporan],
        r.action_taken ?? '-',
        r.deskripsi_laporan,
      ]),
    )
  }

  return (
    <section className="adm-card" aria-label={title}>
      <div className="adm-section-head">
        <div>
          <h2 className="adm-section-title">{title}</h2>
        </div>
      </div>

      <div className="adm-toolbar">
        <div className="adm-toolbar-left">
          <label className="adm-rows-ctl">
            <span>Tampilkan</span>
            <select
              className="adm-select-pill"
              aria-label="Jumlah baris per halaman"
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value))
                setPage(1)
              }}
            >
              <option value={8}>8</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
            <span>baris</span>
          </label>

          <div className="adm-search-inline">
            <Search size={15} color="#6b6b6b" />
            <input
              type="search"
              placeholder="Cari ID, nama, kategori..."
              aria-label="Cari laporan"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
          </div>

          <select
            className="adm-select-light"
            aria-label="Filter status laporan"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as ReportStatus | '')
              setPage(1)
            }}
          >
            <option value="">Semua Status</option>
            {REPORT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {STATUS_LABEL[st]}
              </option>
            ))}
          </select>
        </div>

        <div className="adm-toolbar-right">
          <input
            type="date"
            className="adm-date-input"
            aria-label="Filter tanggal laporan"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value)
              setPage(1)
            }}
          />
          {dateFilter && (
            <button
              type="button"
              className="adm-btn adm-btn-outline adm-btn-sm"
              onClick={() => {
                setDateFilter('')
                setPage(1)
              }}
            >
              Reset Tanggal
            </button>
          )}
          <button
            type="button"
            className="adm-btn adm-btn-dark"
            disabled={loading || filtered.length === 0}
            onClick={handleExportCsv}
          >
            <Download size={15} />
            <span>Unduh Tabel</span>
          </button>
        </div>
      </div>

      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="skeleton" style={{ height: 42 }} />
          <div className="skeleton" style={{ height: 42 }} />
          <div className="skeleton" style={{ height: 42 }} />
        </div>
      )}

      {!loading && error && (
        <div className="alert error" role="alert" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <span>{error}</span>
          {onRetry && (
            <button type="button" className="adm-btn adm-btn-outline adm-btn-sm" onClick={onRetry}>
              <RefreshCw size={13} />
              <span>Coba Lagi</span>
            </button>
          )}
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>
                    <button type="button" className="adm-th-btn" onClick={() => toggleSort('id')}>
                      ID {renderSortIcon('id')}
                    </button>
                  </th>
                  <th>
                    <button type="button" className="adm-th-btn" onClick={() => toggleSort('reporter')}>
                      Pelapor {renderSortIcon('reporter')}
                    </button>
                  </th>
                  <th>
                    <button type="button" className="adm-th-btn" onClick={() => toggleSort('reported')}>
                      Terlapor {renderSortIcon('reported')}
                    </button>
                  </th>
                  <th>
                    <button type="button" className="adm-th-btn" onClick={() => toggleSort('date')}>
                      Tanggal {renderSortIcon('date')}
                    </button>
                  </th>
                  <th>
                    <button type="button" className="adm-th-btn" onClick={() => toggleSort('reason')}>
                      Kategori {renderSortIcon('reason')}
                    </button>
                  </th>
                  <th>
                    <button type="button" className="adm-th-btn" onClick={() => toggleSort('status')}>
                      Status {renderSortIcon('status')}
                    </button>
                  </th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '28px 12px', color: 'var(--color-muted)' }}>
                      Tidak ada laporan yang cocok dengan filter saat ini.
                    </td>
                  </tr>
                ) : (
                  visible.map((r) => (
                    <tr key={r.report_id}>
                      <td className="adm-cell-strong">{r.display_code ?? shortId(r.report_id)}</td>
                      <td>
                        <span className="adm-cell-strong">{reporterName(r)}</span>
                        {r.reporter?.fakultas && <span className="adm-cell-sub">{r.reporter.fakultas}</span>}
                      </td>
                      <td>
                        <span className="adm-cell-strong">{reportedPrimaryName(r)}</span>
                        <span className="adm-cell-sub">
                          {r.target_type === 'product'
                            ? r.reported_product?.judul_produk ?? `Listing ${shortId(r.reported_product_id ?? r.target_id)}`
                            : r.reported_user?.email_kampus ?? `Akun ${shortId(r.target_id)}`}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{fmtDateTime(r.tanggal_laporan)}</td>
                      <td>
                        <span className={categoryBadgeClass(r.alasan)}>{r.alasan}</span>
                      </td>
                      <td>
                        <span className={statusBadgeClass(r.status_laporan)}>{STATUS_LABEL[r.status_laporan]}</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="adm-btn adm-btn-primary adm-btn-sm"
                          onClick={() => onSelectReport(r)}
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="adm-table-foot">
            <span>
              {filtered.length === 0
                ? 'Menampilkan 0 laporan'
                : `Menampilkan ${startIdx + 1}–${Math.min(startIdx + rowsPerPage, filtered.length)} dari ${filtered.length} laporan`}
            </span>

            <div className="adm-pagination" aria-label="Navigasi halaman tabel">
              <button
                type="button"
                className="adm-page-btn"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Sebelumnya
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`adm-page-btn${n === safePage ? ' active' : ''}`}
                  aria-current={n === safePage ? 'page' : undefined}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                className="adm-page-btn"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Selanjutnya
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
