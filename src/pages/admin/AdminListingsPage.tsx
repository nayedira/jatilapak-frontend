import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronUp, Download, RefreshCw, Search } from 'react-feather'
import AdminLayout from '../../components/admin/AdminLayout'
import ListingDetailModal from '../../components/admin/ListingDetailModal'
import {
  getAdminSettings,
  listAdminListings,
  listAdminReports,
  shortId,
  type AdminCategorySetting,
  type AdminListing,
} from '../../lib/api/admin'
import { ApiError } from '../../lib/api/client'
import { downloadCsv } from '../../lib/csv'
import { authSession } from '../../lib/session'

type SortField = 'id' | 'barang' | 'pelapak' | 'tanggal' | 'status'
type SortDir = 'asc' | 'desc'
type StatusFilter = '' | 'Available' | 'Sold'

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

function toIsoDate(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function AdminListingsPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<AdminListing[]>([])
  const [categories, setCategories] = useState<AdminCategorySetting[]>([])
  const [pendingReports, setPendingReports] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<AdminListing | null>(null)

  const [rowsPerPage, setRowsPerPage] = useState(8)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('')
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
      const [list, rep, cfg] = await Promise.all([
        listAdminListings(),
        listAdminReports({ page: 1, limit: 100 }).catch(() => null),
        getAdminSettings().catch(() => null),
      ])
      setItems(list.items ?? [])
      if (rep) {
        setPendingReports((rep.items ?? []).filter((r) => r.status_laporan === 'Pending').length)
      }
      if (cfg) {
        setCategories(cfg.categories ?? [])
      }
    } catch (err) {
      if (err instanceof ApiError && err.httpStatus === 401) {
        handleUnauthorized()
        return
      }
      setError(err instanceof ApiError ? err.message : 'Gagal memuat daftar lapak.')
    } finally {
      setLoading(false)
    }
  }, [handleUnauthorized])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      listAdminListings(),
      listAdminReports({ page: 1, limit: 100 }).catch(() => null),
      getAdminSettings().catch(() => null),
    ])
      .then(([list, rep, cfg]) => {
        if (cancelled) return
        setItems(list.items ?? [])
        if (rep) {
          setPendingReports((rep.items ?? []).filter((r) => r.status_laporan === 'Pending').length)
        }
        if (cfg) {
          setCategories(cfg.categories ?? [])
        }
      })
      .catch((err) => {
        if (cancelled) return
        if (err instanceof ApiError && err.httpStatus === 401) {
          handleUnauthorized()
          return
        }
        setError(err instanceof ApiError ? err.message : 'Gagal memuat daftar lapak.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [handleUnauthorized])

  const categoryOptions = useMemo(() => {
    const map = new Map<string, boolean>()
    for (const c of categories) {
      map.set(c.nama, c.aktif)
    }
    for (const item of items) {
      if (item.kategori && !map.has(item.kategori)) {
        map.set(item.kategori, true)
      }
    }
    return [...map.entries()].map(([nama, aktif]) => ({ nama, aktif }))
  }, [categories, items])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = items.filter((item) => {
      if (categoryFilter && item.kategori !== categoryFilter) return false
      if (statusFilter && item.status_stok !== statusFilter) return false
      if (dateFilter && toIsoDate(item.tanggal_unggah) !== dateFilter) return false
      if (!q) return true
      const hay = [
        item.display_code ?? shortId(item.product_id),
        item.product_id,
        item.judul_produk,
        item.kategori,
        item.seller.nama_lengkap,
        item.seller.fakultas ?? '',
        item.seller.npm ?? '',
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })

    const dir = sortDir === 'asc' ? 1 : -1
    return [...list].sort((a, b) => {
      switch (sortField) {
        case 'id':
          return (a.display_code ?? a.product_id).localeCompare(b.display_code ?? b.product_id) * dir
        case 'barang':
          return a.judul_produk.localeCompare(b.judul_produk) * dir
        case 'pelapak':
          return a.seller.nama_lengkap.localeCompare(b.seller.nama_lengkap) * dir
        case 'status':
          return a.status_stok.localeCompare(b.status_stok) * dir
        case 'tanggal':
        default:
          return (+new Date(a.tanggal_unggah) - +new Date(b.tanggal_unggah)) * dir
      }
    })
  }, [items, search, categoryFilter, statusFilter, dateFilter, sortField, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage))
  const safePage = Math.min(page, totalPages)
  const startIdx = (safePage - 1) * rowsPerPage
  const visible = filtered.slice(startIdx, startIdx + rowsPerPage)

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir(field === 'tanggal' ? 'desc' : 'asc')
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
      `lapak-jatilapak-${today}.csv`,
      [
        'ID Lapak',
        'Product ID',
        'Nama Barang',
        'Kategori',
        'Kondisi',
        'Harga (Rp)',
        'Pelapak',
        'NPM Pelapak',
        'Fakultas',
        'Tanggal Unggah',
        'Status',
      ],
      filtered.map((item) => [
        item.display_code ?? shortId(item.product_id),
        item.product_id,
        item.judul_produk,
        item.kategori,
        item.kondisi_barang === 'New' ? 'Baru' : 'Bekas',
        item.harga,
        item.seller.nama_lengkap,
        item.seller.npm ?? '-',
        item.seller.fakultas ?? '-',
        fmtDt(item.tanggal_unggah),
        item.status_stok === 'Sold' ? 'Terjual' : 'Aktif',
      ]),
    )
  }

  return (
    <AdminLayout
      title="Lapak"
      pendingCount={pendingReports}
      searchValue={search}
      onSearchSubmit={(q) => {
        setSearch(q)
        setPage(1)
      }}
    >
      <section className="adm-card" aria-label="Tabel Lapak">
        <div className="adm-section-head">
          <div>
            <h2 className="adm-section-title">Tabel Lapak</h2>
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
                placeholder="Cari barang, pelapak, ID..."
                aria-label="Cari lapak"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
              />
            </div>

            <select
              className="adm-select-light"
              aria-label="Filter kategori lapak"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setPage(1)
              }}
            >
              <option value="">Semua Kategori</option>
              {categoryOptions.map((c) => (
                <option key={c.nama} value={c.nama}>
                  {c.aktif ? c.nama : `${c.nama} (Nonaktif)`}
                </option>
              ))}
            </select>

            <select
              className="adm-select-light"
              aria-label="Filter status lapak"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as StatusFilter)
                setPage(1)
              }}
            >
              <option value="">Semua Status</option>
              <option value="Available">Aktif</option>
              <option value="Sold">Terjual</option>
            </select>
          </div>

          <div className="adm-toolbar-right">
            <input
              type="date"
              className="adm-date-input"
              aria-label="Filter tanggal unggah"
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
                        ID {renderSortIcon('id')}
                      </button>
                    </th>
                    <th>
                      <button type="button" className="adm-th-btn" onClick={() => toggleSort('barang')}>
                        Nama Barang {renderSortIcon('barang')}
                      </button>
                    </th>
                    <th>
                      <button type="button" className="adm-th-btn" onClick={() => toggleSort('pelapak')}>
                        Pelapak {renderSortIcon('pelapak')}
                      </button>
                    </th>
                    <th>
                      <button type="button" className="adm-th-btn" onClick={() => toggleSort('tanggal')}>
                        Tanggal {renderSortIcon('tanggal')}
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
                      <td colSpan={6} style={{ textAlign: 'center', padding: '28px 12px', color: 'var(--color-muted)' }}>
                        Tidak ada lapak yang cocok dengan filter saat ini.
                      </td>
                    </tr>
                  ) : (
                    visible.map((item) => {
                      const isSold = item.status_stok === 'Sold'
                      return (
                        <tr key={item.product_id}>
                          <td className="adm-cell-strong">{item.display_code ?? shortId(item.product_id)}</td>
                          <td>
                            <span className="adm-cell-strong">{item.judul_produk}</span>
                            <span className="adm-cell-sub">
                              {item.kategori} · Rp {nf.format(item.harga)}
                            </span>
                          </td>
                          <td>
                            <span className="adm-cell-strong">{item.seller.nama_lengkap}</span>
                            {item.seller.fakultas && <span className="adm-cell-sub">{item.seller.fakultas}</span>}
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>{fmtDt(item.tanggal_unggah)}</td>
                          <td>
                            <span className={isSold ? 'adm-badge st-rejected' : 'adm-badge st-resolved'}>
                              {isSold ? 'Terjual' : 'Aktif'}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="adm-btn adm-btn-primary adm-btn-sm"
                              onClick={() => setSelected(item)}
                            >
                              Detail
                            </button>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="adm-table-foot">
              <span>
                {filtered.length === 0
                  ? 'Menampilkan 0 lapak'
                  : `Menampilkan ${startIdx + 1}–${Math.min(startIdx + rowsPerPage, filtered.length)} dari ${filtered.length} lapak`}
              </span>

              <div className="adm-pagination" aria-label="Navigasi halaman tabel lapak">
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

      <ListingDetailModal listing={selected} onClose={() => setSelected(null)} />
    </AdminLayout>
  )
}
