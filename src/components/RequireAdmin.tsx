import { Navigate, useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { ShieldOff } from 'react-feather'
import { authSession } from '../lib/session'

export default function RequireAdmin({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const token = authSession.token()
  const user = authSession.user()

  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== 'admin') {
    return (
      <div className="adm-forbidden">
        <div className="adm-forbidden-card">
          <div className="adm-forbidden-icon" aria-hidden="true">
            <ShieldOff size={28} />
          </div>
          <h1>Akses Khusus Admin</h1>
          <p>
            Akun <strong>{user.email_kampus}</strong> memiliki peran <code>{user.role}</code> dan tidak memiliki izin
            untuk membuka Portal Moderasi Admin JatiLapak (403 Forbidden).
          </p>
          <div className="adm-forbidden-actions">
            <button
              type="button"
              className="adm-btn adm-btn-outline"
              onClick={() => navigate('/home', { replace: true })}
            >
              Kembali ke Beranda
            </button>
            <button
              type="button"
              className="adm-btn adm-btn-primary"
              onClick={() => {
                authSession.clear()
                navigate('/login', { replace: true })
              }}
            >
              Keluar &amp; Masuk sebagai Admin
            </button>
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
