import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronUp, Download, RefreshCw, Search } from 'react-feather'
import AdminLayout from '../../components/admin/AdminLayout'
import UserDetailModal from '../../components/admin/UserDetailModal'
import {
  USER_STATUS_LABEL,
  listAdminReports,
  listAdminUsers,
  type AdminUser,
  type UserVerificationStatus,
} from '../../lib/api/admin'
import { ApiError } from '../../lib/api/client'
import { downloadCsv } from '../../lib/csv'
import { authSession } from '../../lib/session'

type SortField = 'id' | 'nama' | 'npm' | 'fakultas' | 'email' | 'tanggal' | 'status'
type SortDir = 'asc' | 'desc'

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

function statusBadgeClass(status: UserVerificationStatus) {
  switch (status) {
    case 'verified':
      return 'adm-badge st-resolved'
    case 'pending_otp':
      return 'adm-badge st-pending'
    case 'blocked':
      return 'adm-badge cat-penipuan'
  }
}

export default function AdminUsersPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<AdminUser[]>([])
  const [pendingReports, setPendingReports] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<AdminUser | null>(null)
  const [toast, setToast] = useState('')

  const [rowsPerPage, setRowsPerPage] = useState(8)
  const [search, setSearch] = useState('')
  const [fakultasFilter, setFakultasFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<UserVerificationStatus | ''>('')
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
      const [usr, rep] = await Promise.all([
        listAdminUsers(1, 100),
        listAdminReports({ page: 1, limit: 100 }).catch(() => null),
      ])
      setItems(usr.items ?? [])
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
          ? 'Endpoint daftar pengguna admin (/api/v1/admin/users) belum tersedia di backend. Aktifkan VITE_USE_MOCK=true untuk pratinjau.'
          : err instanceof ApiError
            ? err.message
            : 'Gagal memuat daftar pengguna.',
      )
    } finally {
      setLoading(false)
    }
  }, [handleUnauthorized])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      listAdminUsers(1, 100),
      listAdminReports({ page: 1, limit: 100 }).catch(() => null),
    ])
      .then(([usr, rep]) => {
        if (cancelled) return
        setItems(usr.items ?? [])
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
            ? 'Endpoint daftar pengguna admin (/api/v1/admin/users) belum tersedia di backend. Aktifkan VITE_USE_MOCK=true untuk pratinjau.'
            : err instanceof ApiError
              ? err.message
              : 'Gagal memuat daftar pengguna.',
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [handleUnauthorized])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 3500)
    return () => clearTimeout(t)
  }, [toast])

  const fakultasOptions = useMemo(() => [...new Set(items.map((u) => u.fakultas))].sort(), [items])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = items.filter((u) => {
      if (fakultasFilter && u.fakultas !== fakultasFilter) return false
      if (statusFilter && u.status_verifikasi !== statusFilter) return false
      if (dateFilter && toIsoDate(u.tanggal_registrasi) !== dateFilter) return false
      if (!q) return true
      const hay = [
        u.display_code,
        u.nama_lengkap,
        u.username,
        u.npm,
        u.fakultas,
        u.program_studi,
        u.email_kampus,
        USER_STATUS_LABEL[u.status_verifikasi],
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })

    const dir = sortDir === 'asc' ? 1 : -1
    return [...list].sort((a, b) => {
      switch (sortField) {
        case 'id':
          return a.display_code.localeCompare(b.display_code) * dir
        case 'nama':
          return a.nama_lengkap.localeCompare(b.nama_lengkap) * dir
        case 'npm':
          return a.npm.localeCompare(b.npm) * dir
        case 'fakultas':
          return a.fakultas.localeCompare(b.fakultas) * dir
        case 'email':
          return a.email_kampus.localeCompare(b.email_kampus) * dir
        case 'status':
          return a.status_verifikasi.localeCompare(b.status_verifikasi) * dir
        case 'tanggal':
        default:
          return (+new Date(a.tanggal_registrasi) - +new Date(b.tanggal_registrasi)) * dir
      }
    })
  }, [items, search, fakultasFilter, statusFilter, dateFilter, sortField, sortDir])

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

  function handleUserUpdated(updated: AdminUser, message: string) {
    setItems((prev) => prev.map((u) => (u.user_id === updated.user_id ? updated : u)))
    setToast(message)
  }

  function handleExportCsv() {
    const today = new Date().toISOString().slice(0, 10)
    downloadCsv(
      `pengguna-jatilapak-${today}.csv`,
      [
        'ID Pengguna',
        'Nama Lengkap',
        'Username',
        'NPM',
        'Fakultas',
        'Program Studi',
        'Angkatan',
        'Email Kampus',
        'Role',
        'Tanggal Registrasi',
        'Status',
      ],
      filtered.map((u) => [
        u.display_code,
        u.nama_lengkap,
        u.username,
        u.npm,
        u.fakultas,
        u.program_studi,
        u.angkatan,
        u.email_kampus,
        u.role,
        fmtDt(u.tanggal_registrasi),
        USER_STATUS_LABEL[u.status_verifikasi],
      ]),
    )
  }

  return (
    <AdminLayout
      title="Pengguna"
      pendingCount={pendingReports}
      searchValue={search}
      onSearchSubmit={(q) => {
        setSearch(q)
        setPage(1)
      }}
    >
      <section className="adm-card" aria-label="Tabel Pengguna">
        <div className="adm-section-head">
          <div>
            <h2 className="adm-section-title">Tabel Pengguna</h2>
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
                placeholder="Cari nama, NPM, email..."
                aria-label="Cari pengguna"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
              />
            </div>

            <select
              className="adm-select-light"
              aria-label="Filter fakultas"
              value={fakultasFilter}
              onChange={(e) => {
                setFakultasFilter(e.target.value)
                setPage(1)
              }}
            >
              <option value="">Semua Fakultas</option>
              {fakultasOptions.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>

            <select
              className="adm-select-light"
              aria-label="Filter status pengguna"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as UserVerificationStatus | '')
                setPage(1)
              }}
            >
              <option value="">Semua Status</option>
              <option value="verified">Terverifikasi</option>
              <option value="pending_otp">Menunggu</option>
              <option value="blocked">Diblokir</option>
            </select>
          </div>

          <div className="adm-toolbar-right">
            <input
              type="date"
              className="adm-date-input"
              aria-label="Filter tanggal registrasi"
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
                      <button type="button" className="adm-th-btn" onClick={() => toggleSort('nama')}>
                        Nama {renderSortIcon('nama')}
                      </button>
                    </th>
                    <th>
                      <button type="button" className="adm-th-btn" onClick={() => toggleSort('npm')}>
                        NPM {renderSortIcon('npm')}
                      </button>
                    </th>
                    <th>
                      <button type="button" className="adm-th-btn" onClick={() => toggleSort('fakultas')}>
                        Fakultas {renderSortIcon('fakultas')}
                      </button>
                    </th>
                    <th>
                      <button type="button" className="adm-th-btn" onClick={() => toggleSort('email')}>
                        Email {renderSortIcon('email')}
                      </button>
                    </th>
                    <th>
                      <button type="button" className="adm-th-btn" onClick={() => toggleSort('tanggal')}>
                        Tanggal Registrasi {renderSortIcon('tanggal')}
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
                      <td colSpan={8} style={{ textAlign: 'center', padding: '28px 12px', color: 'var(--color-muted)' }}>
                        Tidak ada pengguna yang cocok dengan filter saat ini.
                      </td>
                    </tr>
                  ) : (
                    visible.map((u) => (
                      <tr key={u.user_id}>
                        <td className="adm-cell-strong" style={{ whiteSpace: 'nowrap' }}>
                          {u.display_code}
                        </td>
                        <td>
                          <span className="adm-cell-strong">{u.nama_lengkap}</span>
                          {u.role === 'admin' && <span className="adm-cell-sub">Admin Portal</span>}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>{u.npm}</td>
                        <td>{u.fakultas}</td>
                        <td className="adm-email-cell" title={u.email_kampus}>
                          {u.email_kampus}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>{fmtDt(u.tanggal_registrasi)}</td>
                        <td>
                          <span className={statusBadgeClass(u.status_verifikasi)}>
                            {USER_STATUS_LABEL[u.status_verifikasi]}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="adm-btn adm-btn-primary adm-btn-sm"
                            onClick={() => setSelected(u)}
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
                  ? 'Menampilkan 0 pengguna'
                  : `Menampilkan ${startIdx + 1}–${Math.min(startIdx + rowsPerPage, filtered.length)} dari ${filtered.length} pengguna`}
              </span>

              <div className="adm-pagination" aria-label="Navigasi halaman tabel pengguna">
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

      <UserDetailModal
        user={selected}
        onClose={() => setSelected(null)}
        onUpdated={handleUserUpdated}
        onUnauthorized={handleUnauthorized}
      />

      {toast && (
        <div className="adm-toast" role="status">
          {toast}
        </div>
      )}
    </AdminLayout>
  )
}
