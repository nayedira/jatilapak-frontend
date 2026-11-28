import { useEffect, useState } from 'react'
import { X } from 'react-feather'
import {
  USER_STATUS_LABEL,
  updateAdminUserStatus,
  type AdminUser,
  type UserVerificationStatus,
} from '../../lib/api/admin'
import { ApiError } from '../../lib/api/client'
import { initials } from '../../lib/format'

interface Props {
  user: AdminUser | null
  onClose: () => void
  onUpdated: (updated: AdminUser, message: string) => void
  onUnauthorized: () => void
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

function userStatusBadgeClass(status: UserVerificationStatus) {
  switch (status) {
    case 'verified':
      return 'adm-badge st-resolved'
    case 'pending_otp':
      return 'adm-badge st-pending'
    case 'blocked':
      return 'adm-badge cat-penipuan'
  }
}

export default function UserDetailModal({ user, onClose, onUpdated, onUnauthorized }: Props) {
  if (!user) return null
  return (
    <UserDetailDialog
      key={user.user_id}
      user={user}
      onClose={onClose}
      onUpdated={onUpdated}
      onUnauthorized={onUnauthorized}
    />
  )
}

function UserDetailDialog({
  user,
  onClose,
  onUpdated,
  onUnauthorized,
}: {
  user: AdminUser
  onClose: () => void
  onUpdated: (updated: AdminUser, message: string) => void
  onUnauthorized: () => void
}) {
  const [followUpOpen, setFollowUpOpen] = useState(false)
  const [targetStatus, setTargetStatus] = useState<UserVerificationStatus | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [submitting, onClose])

  const isAdmin = user.role === 'admin'
  const isBlocked = user.status_verifikasi === 'blocked'
  const isPending = user.status_verifikasi === 'pending_otp'

  async function handleConfirm() {
    if (!targetStatus || submitting) return
    setSubmitting(true)
    setErr('')
    try {
      const updated = await updateAdminUserStatus(user.user_id, targetStatus)
      const msg =
        targetStatus === 'blocked'
          ? `Akun ${user.nama_lengkap} berhasil diblokir permanen.`
          : isBlocked
            ? `Akun ${user.nama_lengkap} berhasil diaktifkan kembali.`
            : `Akun ${user.nama_lengkap} berhasil diverifikasi.`
      onUpdated(updated, msg)
      onClose()
    } catch (e) {
      if (e instanceof ApiError && e.httpStatus === 401) {
        onUnauthorized()
        return
      }
      setErr(e instanceof ApiError ? e.message : 'Gagal memperbarui status pengguna.')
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
        aria-labelledby="adm-user-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="adm-modal-head">
          <div>
            <h2 id="adm-user-title">Detail Pengguna</h2>
            <p className="adm-modal-id">Informasi lengkap pengguna</p>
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

        <div className="adm-user-hero">
          <div className="adm-user-hero-avatar" aria-hidden="true">
            {initials(user.nama_lengkap)}
          </div>
          <div>
            <h3>{user.nama_lengkap}</h3>
            <p>User ID: {user.display_code}</p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              <span className="adm-badge cat-spam">{user.role === 'admin' ? 'Admin' : 'User'}</span>
              <span className={userStatusBadgeClass(user.status_verifikasi)}>
                {USER_STATUS_LABEL[user.status_verifikasi]}
              </span>
            </div>
          </div>
        </div>

        <div className="adm-user-fields">
          <div className="adm-field-tile">
            <span>Username</span>
            <strong>{user.username}</strong>
          </div>
          <div className="adm-field-tile">
            <span>NPM</span>
            <strong>{user.npm}</strong>
          </div>
          <div className="adm-field-tile">
            <span>Fakultas</span>
            <strong>{user.fakultas_lengkap}</strong>
          </div>
          <div className="adm-field-tile">
            <span>Program Studi</span>
            <strong>{user.program_studi}</strong>
          </div>
          <div className="adm-field-tile">
            <span>Angkatan</span>
            <strong>{user.angkatan}</strong>
          </div>
          <div className="adm-field-tile">
            <span>Email</span>
            <strong>{user.email_kampus}</strong>
          </div>
          <div className="adm-field-tile">
            <span>Tanggal Registrasi</span>
            <strong>{fmtDt(user.tanggal_registrasi)} WIB</strong>
          </div>
          <div className="adm-field-tile">
            <span>Role</span>
            <strong>{user.role === 'admin' ? 'Admin' : 'User'}</strong>
          </div>
        </div>

        {followUpOpen && !isAdmin && (
          <div className="adm-action-panel" aria-label="Pilih tindakan pengguna">
            <h3>Tindak Lanjut Akun Pengguna</h3>
            <div className="adm-action-choices two">
              {!isBlocked ? (
                <button
                  type="button"
                  className={`adm-action-choice${targetStatus === 'blocked' ? ' selected' : ''}`}
                  disabled={submitting}
                  onClick={() => setTargetStatus('blocked')}
                >
                  <strong>Blokir Akun Permanen</strong>
                  <span>Mencabut akses login dan transaksi pengguna di JatiLapak.</span>
                </button>
              ) : (
                <button
                  type="button"
                  className={`adm-action-choice${targetStatus === 'verified' ? ' selected' : ''}`}
                  disabled={submitting}
                  onClick={() => setTargetStatus('verified')}
                >
                  <strong>Aktifkan Kembali Akun</strong>
                  <span>Mengembalikan status akun menjadi Terverifikasi agar dapat login lagi.</span>
                </button>
              )}

              {isPending && (
                <button
                  type="button"
                  className={`adm-action-choice${targetStatus === 'verified' ? ' selected' : ''}`}
                  disabled={submitting}
                  onClick={() => setTargetStatus('verified')}
                >
                  <strong>Verifikasi Manual</strong>
                  <span>Menyetujui keaktifan akun mahasiswa Unpad tanpa menunggu OTP ulang.</span>
                </button>
              )}
            </div>

            {err && (
              <div className="alert error" role="alert" style={{ margin: 0 }}>
                {err}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="adm-btn adm-btn-outline"
                disabled={submitting}
                onClick={() => {
                  setFollowUpOpen(false)
                  setTargetStatus(null)
                  setErr('')
                }}
              >
                Batal
              </button>
              <button
                type="button"
                className="adm-btn adm-btn-primary"
                disabled={!targetStatus || submitting}
                onClick={handleConfirm}
              >
                {submitting ? 'Memproses...' : 'Konfirmasi & Simpan'}
              </button>
            </div>
          </div>
        )}

        <div className="adm-modal-foot">
          <button type="button" className="adm-btn adm-btn-outline" disabled={submitting} onClick={onClose}>
            Tutup
          </button>
          {!isAdmin && !followUpOpen && (
            <button type="button" className="adm-btn adm-btn-dark" onClick={() => setFollowUpOpen(true)}>
              Tindak Lanjut
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
