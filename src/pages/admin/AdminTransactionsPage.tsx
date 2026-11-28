import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronUp, Download, RefreshCw, Search, Star } from 'react-feather'
import AdminLayout from '../../components/admin/AdminLayout'
import TransactionDetailModal from '../../components/admin/TransactionDetailModal'
import {
  listAdminReports,
  listAdminTransactions,
  type AdminTransaction,
  type AdminTransactionSummary,
} from '../../lib/api/admin'
import { ApiError } from '../../lib/api/client'
import { downloadCsv } from '../../lib/csv'
import { authSession } from '../../lib/session'

type SortField = 'id' | 'barang' | 'penjual' | 'pembeli' | 'nominal' | 'cod' | 'tanggal' | 'rating'
type SortDir = 'asc' | 'desc'

const nf = new Intl.NumberFormat('id-ID')
const df = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

function fmtDate(iso: string) {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : df.format(d)
}

function toIsoDate(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function AdminTransactionsPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<AdminTransaction[]>([])
  const [summary, setSummary] = useState<AdminTransactionSummary | null>(null)
  const [pendingReports, setPendingReports] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<AdminTransaction | null>(null)

  const [rowsPerPage, setRowsPerPage] = useState(8)
  const [search, setSearch] = useState('')
  const [codFilter, setCodFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [sortField, setSortField] = useState<SortField>('tanggal')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [page, setPage] = useState(1)

  const handleUnauthorized = useCallback(() => {
    authSession.clear()
    navigate('/login', { replace: true })
  }, [navigate])

  const reload = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [tx, rep] = await Promise.all([
        listAdminTransactions(1, 100),
        listAdminReports({ page: 1, limit: 100 }).catch(() => null),
      ])
      setItems(tx.items ?? [])
      setSummary(tx.summary ?? null)
      if (rep) {
        setPendingReports((rep.items ?? []).filter((r) => r.status_laporan === 'Pending').length)
      }
    } catch (err) {
      if (err instanceof ApiError && err.httpStatus === 401) {
        handleUnauthorized()
        return
      }
      setError(
        err instanceof ApiError && err.httpStatus === 404
          ? 'Endpoint riwayat transaksi admin (/api/v1/admin/transactions) belum tersedia di backend. Aktifkan VITE_USE_MOCK=true untuk pratinjau.'
          : err instanceof ApiError
            ? err.message
            : 'Gagal memuat riwayat transaksi.',
      )
    } finally {
      setLoading(false)
    }
  }, [handleUnauthorized])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      listAdminTransactions(1, 100),
      listAdminReports({ page: 1, limit: 100 }).catch(() => null),
    ])
      .then(([tx, rep]) => {
        if (cancelled) return
        setItems(tx.items ?? [])
        setSummary(tx.summary ?? null)
        if (rep) {
          setPendingReports((rep.items ?? []).filter((r) => r.status_laporan === 'Pending').length)
        }
      })
      .catch((err) => {
        if (cancelled) return
        if (err instanceof ApiError && err.httpStatus === 401) {
          handleUnauthorized()
          return
        }
        setError(
          err instanceof ApiError && err.httpStatus === 404
            ? 'Endpoint riwayat transaksi admin (/api/v1/admin/transactions) belum tersedia di backend. Aktifkan VITE_USE_MOCK=true untuk pratinjau.'
            : err instanceof ApiError
              ? err.message
              : 'Gagal memuat riwayat transaksi.',
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [handleUnauthorized])

  const codOptions = useMemo(() => [...new Set(items.map((t) => t.titik_cod))].sort(), [items])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = items.filter((t) => {
      if (codFilter && t.titik_cod !== codFilter) return false
      if (dateFilter && toIsoDate(t.tanggal_selesai) !== dateFilter) return false
      if (!q) return true
      const hay = [
        t.transaction_id,
        t.nama_barang,
        t.kategori,
        t.penjual.nama_lengkap,
        t.penjual.npm,
        t.pembeli.nama_lengkap,
        t.pembeli.npm,
        t.titik_cod,
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })

    const dir = sortDir === 'asc' ? 1 : -1
    return [...list].sort((a, b) => {
      switch (sortField) {
        case 'id':
          return a.transaction_id.localeCompare(b.transaction_id) * dir
        case 'barang':
          return a.nama_barang.localeCompare(b.nama_barang) * dir
        case 'penjual':
          return a.penjual.nama_lengkap.localeCompare(b.penjual.nama_lengkap) * dir
        case 'pembeli':
          return a.pembeli.nama_lengkap.localeCompare(b.pembeli.nama_lengkap) * dir
        case 'nominal':
          return (a.nominal - b.nominal) * dir
        case 'cod':
          return a.titik_cod.localeCompare(b.titik_cod) * dir
        case 'rating':
          return ((a.rating ?? 0) - (b.rating ?? 0)) * dir
        case 'tanggal':
        default:
          return (+new Date(a.tanggal_selesai) - +new Date(b.tanggal_selesai)) * dir
      }
    })
  }, [items, search, codFilter, dateFilter, sortField, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage))
  const safePage = Math.min(page, totalPages)
  const startIdx = (safePage - 1) * rowsPerPage
  const visible = filtered.slice(startIdx, startIdx + rowsPerPage)

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir(field === 'tanggal' || field === 'nominal' || field === 'rating' ? 'desc' : 'asc')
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
      `transaksi-jatilapak-${today}.csv`,
      [
        'ID Transaksi',
        'Nama Barang',
        'Kategori',
        'Kondisi',
        'Penjual',
        'NPM Penjual',
        'Pembeli',
        'NPM Pembeli',
        'Nominal (Rp)',
        'Titik COD',
        'Tanggal',
        'Rating',
        'Status',
      ],
      filtered.map((t) => [
        t.transaction_id,
        t.nama_barang,
        t.kategori,
        t.kondisi_barang === 'New' ? 'Baru' : 'Bekas',
        t.penjual.nama_lengkap,
        t.penjual.npm,
        t.pembeli.nama_lengkap,
        t.pembeli.npm,
        t.nominal,
        t.titik_cod,
        fmtDate(t.tanggal_selesai),
        t.rating != null ? t.rating.toFixed(1) : '-',
        t.status,
      ]),
    )
  }

  return (
    <AdminLayout
      title="Transaksi"
      pendingCount={pendingReports}
      searchValue={search}
      onSearchSubmit={(q) => {
        setSearch(q)
        setPage(1)
      }}
    >
      <section className="adm-kpi-grid" aria-label="Ringkasan metrik transaksi COD">
        <div className="adm-kpi-card stat">
          <p className="adm-kpi-label">Total Transaksi Selesai</p>
          <p className="adm-kpi-val">{summary ? nf.format(summary.total_selesai) : '-'}</p>
          <p className="adm-kpi-sub">Transaksi COD yang sudah selesai</p>
        </div>

        <div className="adm-kpi-card stat">
          <p className="adm-kpi-label">Estimasi GMV / Perputaran</p>
          <p className="adm-kpi-val" style={{ color: 'var(--color-primary)' }}>
            {summary ? `Rp ${nf.format(summary.estimasi_gmv)}` : '-'}
          </p>
          <p className="adm-kpi-sub">Nilai transaksi COD aktif</p>
        </div>

        <div className="adm-kpi-card stat">
          <p className="adm-kpi-label">Transaksi Bulan Ini</p>
          <p className="adm-kpi-val">{summary ? nf.format(summary.transaksi_bulan_ini) : '-'}</p>
          <p className="adm-kpi-sub">Aktivitas COD terbaru</p>
        </div>

        <div className="adm-kpi-card stat">
          <p className="adm-kpi-label">Rerata Rating Transaksi</p>
          <p className="adm-kpi-val">
            {summary ? `${summary.rerata_rating.toFixed(1)} / 5.0` : '-'}
          </p>
          <p className="adm-kpi-sub">Kualitas transaksi COD</p>
        </div>
      </section>

      <section className="adm-card" aria-label="Riwayat Transaksi">
        <div className="adm-section-head">
          <div>
            <h2 className="adm-section-title">Riwayat Transaksi</h2>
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
                placeholder="Cari ID, barang, penjual..."
                aria-label="Cari transaksi"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
              />
            </div>

            <select
              className="adm-select-light"
              aria-label="Filter titik COD"
              value={codFilter}
              onChange={(e) => {
                setCodFilter(e.target.value)
                setPage(1)
              }}
            >
              <option value="">Semua Titik COD</option>
              {codOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="adm-toolbar-right">
            <input
              type="date"
              className="adm-date-input"
              aria-label="Filter tanggal transaksi"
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
          <div
            className="alert error"
            role="alert"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
          >
            <span>{error}</span>
            <button type="button" className="adm-btn adm-btn-outline adm-btn-sm" onClick={reload}>
              <RefreshCw size={13} />
              <span>Coba Lagi</span>
            </button>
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
                        ID Transaksi {renderSortIcon('id')}
                      </button>
                    </th>
                    <th>
                      <button type="button" className="adm-th-btn" onClick={() => toggleSort('barang')}>
                        Nama Barang {renderSortIcon('barang')}
                      </button>
                    </th>
                    <th>
                      <button type="button" className="adm-th-btn" onClick={() => toggleSort('penjual')}>
                        Penjual {renderSortIcon('penjual')}
                      </button>
                    </th>
                    <th>
                      <button type="button" className="adm-th-btn" onClick={() => toggleSort('pembeli')}>
                        Pembeli {renderSortIcon('pembeli')}
                      </button>
                    </th>
                    <th>
                      <button type="button" className="adm-th-btn" onClick={() => toggleSort('nominal')}>
                        Nominal {renderSortIcon('nominal')}
                      </button>
                    </th>
                    <th>
                      <button type="button" className="adm-th-btn" onClick={() => toggleSort('cod')}>
                        Titik COD {renderSortIcon('cod')}
                      </button>
                    </th>
                    <th>
                      <button type="button" className="adm-th-btn" onClick={() => toggleSort('tanggal')}>
                        Tanggal {renderSortIcon('tanggal')}
                      </button>
                    </th>
                    <th>
                      <button type="button" className="adm-th-btn" onClick={() => toggleSort('rating')}>
                        Rating {renderSortIcon('rating')}
                      </button>
                    </th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '28px 12px', color: 'var(--color-muted)' }}>
                        Tidak ada transaksi yang cocok dengan filter saat ini.
                      </td>
                    </tr>
                  ) : (
                    visible.map((t) => (
                      <tr key={t.transaction_id}>
                        <td className="adm-cell-strong" style={{ whiteSpace: 'nowrap' }}>
                          {t.transaction_id}
                        </td>
                        <td>
                          <span className="adm-cell-strong">{t.nama_barang}</span>
                          <span className="adm-cell-sub">{t.kategori}</span>
                        </td>
                        <td>
                          <span className="adm-cell-strong">{t.penjual.nama_lengkap}</span>
                          <span className="adm-cell-sub">{t.penjual.npm}</span>
                        </td>
                        <td>
                          <span className="adm-cell-strong">{t.pembeli.nama_lengkap}</span>
                          <span className="adm-cell-sub">{t.pembeli.fakultas}</span>
                        </td>
                        <td className="adm-cell-strong" style={{ whiteSpace: 'nowrap' }}>
                          Rp {nf.format(t.nominal)}
                        </td>
                        <td>{t.titik_cod}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>{fmtDate(t.tanggal_selesai)}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {t.rating != null ? (
                            <span className="adm-rating-val">
                              {t.rating.toFixed(1)} <Star size={13} fill="#eab308" color="#eab308" />
                            </span>
                          ) : (
                            <span style={{ color: 'var(--color-muted)' }}>-</span>
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="adm-btn adm-btn-primary adm-btn-sm"
                            onClick={() => setSelected(t)}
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
                  ? 'Menampilkan 0 transaksi'
                  : `Menampilkan ${startIdx + 1}–${Math.min(startIdx + rowsPerPage, filtered.length)} dari ${filtered.length} transaksi`}
              </span>

              <div className="adm-pagination" aria-label="Navigasi halaman tabel transaksi">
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

      <TransactionDetailModal transaction={selected} onClose={() => setSelected(null)} />
    </AdminLayout>
  )
}
