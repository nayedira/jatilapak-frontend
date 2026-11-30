import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle, RefreshCw, ShoppingBag, Users } from 'react-feather'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import AdminLayout from '../../components/admin/AdminLayout'
import ReportsTable from '../../components/admin/ReportsTable'
import ReportDetailModal from '../../components/admin/ReportDetailModal'
import {
  getAdminOverview,
  listAdminReports,
  type AdminOverviewData,
  type AdminReport,
  type TrendPoint,
} from '../../lib/api/admin'
import { getMockAdminOverview } from '../../lib/api/mockAdmin'
import { ApiError } from '../../lib/api/client'
import { authSession } from '../../lib/session'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function TrendCard({
  title,
  data,
  stroke,
  unit,
}: {
  title: string
  data: TrendPoint[]
  stroke: string
  unit: string
}) {
  return (
    <div className="adm-chart-card">
      <h2 className="adm-chart-title">{title}</h2>
      <div className="adm-chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
            <CartesianGrid stroke="#ececec" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="tanggal"
              tick={{ fontSize: 11, fill: '#6b6b6b', fontFamily: 'Kedebideri, system-ui, sans-serif' }}
              axisLine={{ stroke: '#d9d9d9' }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: '#6b6b6b', fontFamily: 'Kedebideri, system-ui, sans-serif' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 10,
                border: '1px solid #d9d9d9',
                fontFamily: 'Kedebideri, system-ui, sans-serif',
                fontSize: 12,
              }}
              formatter={(value) => [`${value} ${unit}`, title]}
            />
            <Line
              type="monotone"
              dataKey="nilai"
              stroke={stroke}
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: '#fff', stroke, strokeWidth: 2 }}
              activeDot={{ r: 5, fill: stroke }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default function AdminOverviewPage() {
  const navigate = useNavigate()
  const [reports, setReports] = useState<AdminReport[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [liveOverview, setLiveOverview] = useState<AdminOverviewData | null>(null)
  const [overviewLoading, setOverviewLoading] = useState(!USE_MOCK)
  const [overviewError, setOverviewError] = useState('')
  const [selected, setSelected] = useState<AdminReport | null>(null)
  const [toast, setToast] = useState('')

  const handleUnauthorized = useCallback(() => {
    authSession.clear()
    navigate('/login', { replace: true })
  }, [navigate])

  const reloadOverview = useCallback(async () => {
    if (USE_MOCK) return
    setOverviewLoading(true)
    setOverviewError('')
    try {
      const data = await getAdminOverview()
      setLiveOverview(data)
    } catch (err) {
      if (err instanceof ApiError && err.httpStatus === 401) {
        handleUnauthorized()
        return
      }
      setOverviewError(err instanceof ApiError ? err.message : 'Gagal memuat ringkasan statistik dashboard.')
    } finally {
      setOverviewLoading(false)
    }
  }, [handleUnauthorized])

  const reloadReports = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await listAdminReports({ page: 1, limit: 100 })
      setReports(res.items ?? [])
    } catch (err) {
      if (err instanceof ApiError && err.httpStatus === 401) {
        handleUnauthorized()
        return
      }
      setError(err instanceof ApiError ? err.message : 'Gagal memuat data laporan admin.')
    } finally {
      setLoading(false)
    }
  }, [handleUnauthorized])

  useEffect(() => {
    let cancelled = false
    listAdminReports({ page: 1, limit: 100 })
      .then((res) => {
        if (!cancelled) setReports(res.items ?? [])
      })
      .catch((err) => {
        if (cancelled) return
        if (err instanceof ApiError && err.httpStatus === 401) {
          handleUnauthorized()
          return
        }
        setError(err instanceof ApiError ? err.message : 'Gagal memuat data laporan admin.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    if (!USE_MOCK) {
      getAdminOverview()
        .then((data) => {
          if (!cancelled) {
            setLiveOverview(data)
            setOverviewError('')
          }
        })
        .catch((err) => {
          if (cancelled) return
          if (err instanceof ApiError && err.httpStatus === 401) {
            handleUnauthorized()
            return
          }
          setOverviewError(err instanceof ApiError ? err.message : 'Gagal memuat ringkasan statistik dashboard.')
        })
        .finally(() => {
          if (!cancelled) setOverviewLoading(false)
        })
    }

    return () => {
      cancelled = true
    }
  }, [handleUnauthorized])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 3500)
    return () => clearTimeout(t)
  }, [toast])

  const overview = useMemo(
    () => (USE_MOCK ? getMockAdminOverview(reports) : liveOverview),
    [reports, liveOverview],
  )
  const pendingCount = useMemo(
    () => reports.filter((r) => r.status_laporan === 'Pending').length,
    [reports],
  )

  function handleReportUpdated(updated: AdminReport, msg: string) {
    setReports((prev) => prev.map((r) => (r.report_id === updated.report_id ? updated : r)))
    setToast(msg)
    if (!USE_MOCK) {
      getAdminOverview()
        .then((data) => setLiveOverview(data))
        .catch(() => {})
    }
  }

  return (
    <AdminLayout title="Ringkasan" pendingCount={pendingCount}>
      {!USE_MOCK && overviewLoading && (
        <>
          <section className="adm-kpi-grid" aria-label="Memuat metrik platform">
            <div className="skeleton" style={{ height: 88, borderRadius: 16 }} />
            <div className="skeleton" style={{ height: 88, borderRadius: 16 }} />
            <div className="skeleton" style={{ height: 88, borderRadius: 16 }} />
            <div className="skeleton" style={{ height: 88, borderRadius: 16 }} />
          </section>
          <section className="adm-chart-grid" aria-label="Memuat grafik tren">
            <div className="skeleton" style={{ height: 252, borderRadius: 16 }} />
            <div className="skeleton" style={{ height: 252, borderRadius: 16 }} />
            <div className="skeleton" style={{ height: 252, borderRadius: 16 }} />
          </section>
        </>
      )}

      {!USE_MOCK && !overviewLoading && overviewError && (
        <div
          className="alert error"
          role="alert"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, margin: 0 }}
        >
          <span>{overviewError}</span>
          <button type="button" className="adm-btn adm-btn-outline adm-btn-sm" onClick={reloadOverview}>
            <RefreshCw size={13} />
            <span>Coba Lagi</span>
          </button>
        </div>
      )}

      {overview && (
        <>
          <section className="adm-kpi-grid" aria-label="Ringkasan metrik platform">
            <div className="adm-kpi-card">
              <div className="adm-kpi-icon">
                <Users size={20} />
              </div>
              <div>
                <p className="adm-kpi-label">Total Pengguna</p>
                <p className="adm-kpi-val">{overview.total_pengguna}</p>
              </div>
            </div>

            <div className="adm-kpi-card">
              <div className="adm-kpi-icon teal">
                <ShoppingBag size={20} />
              </div>
              <div>
                <p className="adm-kpi-label">Total Lapak Aktif</p>
                <p className="adm-kpi-val">{overview.total_lapak_aktif}</p>
              </div>
            </div>

            <div className="adm-kpi-card">
              <div className="adm-kpi-icon primary">
                <AlertCircle size={20} />
              </div>
              <div>
                <p className="adm-kpi-label">Total Laporan Aktif</p>
                <p className="adm-kpi-val">{overview.total_laporan_aktif}</p>
              </div>
            </div>

            <div className="adm-kpi-card">
              <div className="adm-kpi-icon">
                <CheckCircle size={20} />
              </div>
              <div>
                <p className="adm-kpi-label">Total Tindakan</p>
                <p className="adm-kpi-val">{overview.total_tindakan}</p>
              </div>
            </div>
          </section>

          <section className="adm-chart-grid" aria-label="Grafik tren aktivitas">
            <TrendCard title="Tren Pengguna Baru" data={overview.tren_pengguna_baru} stroke="#111111" unit="pengguna" />
            <TrendCard title="Tren Lapak Aktif" data={overview.tren_lapak_aktif} stroke="#0d9488" unit="lapak" />
            <TrendCard title="Tren Laporan Masuk" data={overview.tren_laporan_masuk} stroke="#C1082E" unit="laporan" />
          </section>
        </>
      )}

      <ReportsTable
        title="Laporan Aktif"
        reports={reports}
        loading={loading}
        error={error}
        defaultRowsPerPage={10}
        onSelectReport={setSelected}
        onRetry={reloadReports}
      />

      <ReportDetailModal
        report={selected}
        onClose={() => setSelected(null)}
        onUpdated={handleReportUpdated}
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
