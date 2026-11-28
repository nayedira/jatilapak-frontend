import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import AdminLayout from '../../components/admin/AdminLayout'
import ReportsTable from '../../components/admin/ReportsTable'
import ReportDetailModal from '../../components/admin/ReportDetailModal'
import AiSummaryPanel from '../../components/admin/AiSummaryPanel'
import {
  REPORT_STATUSES,
  listAdminReports,
  type AdminReport,
  type ReportStatus,
} from '../../lib/api/admin'
import { ApiError } from '../../lib/api/client'
import { authSession } from '../../lib/session'

export default function AdminReportsPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const qParam = params.get('q') ?? ''
  const rawStatus = params.get('status') ?? ''
  const statusParam: ReportStatus | '' = REPORT_STATUSES.includes(rawStatus as ReportStatus)
    ? (rawStatus as ReportStatus)
    : ''

  const [reports, setReports] = useState<AdminReport[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<AdminReport | null>(null)
  const [toast, setToast] = useState('')

  const handleUnauthorized = useCallback(() => {
    authSession.clear()
    navigate('/login', { replace: true })
  }, [navigate])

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
      setError(err instanceof ApiError ? err.message : 'Gagal memuat daftar laporan.')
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
        setError(err instanceof ApiError ? err.message : 'Gagal memuat daftar laporan.')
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

  const pendingCount = useMemo(
    () => reports.filter((r) => r.status_laporan === 'Pending').length,
    [reports],
  )

  function handleReportUpdated(updated: AdminReport, msg: string) {
    setReports((prev) => prev.map((r) => (r.report_id === updated.report_id ? updated : r)))
    setToast(msg)
  }

  return (
    <AdminLayout title="Laporan" pendingCount={pendingCount} searchValue={qParam}>
      <ReportsTable
        key={`${qParam}|${statusParam}`}
        title="Laporan Aktif"
        reports={reports}
        loading={loading}
        error={error}
        defaultRowsPerPage={8}
        initialSearch={qParam}
        initialStatus={statusParam}
        onSelectReport={setSelected}
        onRetry={reloadReports}
      />

      <AiSummaryPanel
        reports={reports}
        onOpenReport={setSelected}
        onUnauthorized={handleUnauthorized}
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
