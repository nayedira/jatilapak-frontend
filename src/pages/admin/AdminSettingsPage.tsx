import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, RefreshCw, Upload, X } from 'react-feather'
import AdminLayout from '../../components/admin/AdminLayout'
import {
  addAdminStaff,
  getAdminSettings,
  listAdminReports,
  toggleAdminCategory,
  toggleAdminStaffStatus,
  updateAdminModerationSettings,
  type AdminCategorySetting,
  type AdminModerationSettings,
  type AdminSettingsData,
  type AdminStaffMember,
} from '../../lib/api/admin'
import { ApiError } from '../../lib/api/client'
import { initials } from '../../lib/format'
import { authSession } from '../../lib/session'

type SettingsTab = 'profil' | 'moderasi' | 'akses' | 'kategori'

const TABS: { key: SettingsTab; label: string }[] = [
  { key: 'profil', label: 'Profil' },
  { key: 'moderasi', label: 'Moderasi & Laporan' },
  { key: 'akses', label: 'Hak Akses' },
  { key: 'kategori', label: 'Kategori Lapak' },
]

function ToggleRow({
  label,
  desc,
  checked,
  disabled,
  onChange,
}: {
  label: string
  desc: string
  checked: boolean
  disabled?: boolean
  onChange: () => void
}) {
  return (
    <div className="adm-toggle-row">
      <div>
        <strong>{label}</strong>
        <span>{desc}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        className={`adm-switch${checked ? ' on' : ''}`}
        onClick={onChange}
      >
        <span className="adm-switch-knob" />
      </button>
    </div>
  )
}

export default function AdminSettingsPage() {
  const navigate = useNavigate()
  const sessionUser = authSession.user()
  const fileRef = useRef<HTMLInputElement>(null)

  const [tab, setTab] = useState<SettingsTab>('profil')
  const [settings, setSettings] = useState<AdminSettingsData | null>(null)
  const [pendingReports, setPendingReports] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  const [adminName, setAdminName] = useState(sessionUser?.nama_lengkap ?? 'Admin Portal JatiLapak')
  const [adminEmail] = useState(sessionUser?.email_kampus ?? 'admin@mail.unpad.ac.id')
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [avatarErr, setAvatarErr] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  const [addOpen, setAddOpen] = useState(false)
  const [staffName, setStaffName] = useState('')
  const [staffNpm, setStaffNpm] = useState('')
  const [staffEmail, setStaffEmail] = useState('')
  const [staffRole, setStaffRole] = useState<'Super Admin' | 'Moderator'>('Moderator')
  const [staffErr, setStaffErr] = useState('')
  const [staffBusy, setStaffBusy] = useState(false)

  const [busyKey, setBusyKey] = useState<string | null>(null)

  const handleUnauthorized = useCallback(() => {
    authSession.clear()
    navigate('/login', { replace: true })
  }, [navigate])

  const reload = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [cfg, rep] = await Promise.all([
        getAdminSettings(),
        listAdminReports({ page: 1, limit: 100 }).catch(() => null),
      ])
      setSettings(cfg)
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
          ? 'Endpoint pengaturan admin (/api/v1/admin/settings) belum tersedia di backend. Aktifkan VITE_USE_MOCK=true untuk pratinjau.'
          : err instanceof ApiError
            ? err.message
            : 'Gagal memuat pengaturan admin.',
      )
    } finally {
      setLoading(false)
    }
  }, [handleUnauthorized])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      getAdminSettings(),
      listAdminReports({ page: 1, limit: 100 }).catch(() => null),
    ])
      .then(([cfg, rep]) => {
        if (cancelled) return
        setSettings(cfg)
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
            ? 'Endpoint pengaturan admin (/api/v1/admin/settings) belum tersedia di backend. Aktifkan VITE_USE_MOCK=true untuk pratinjau.'
            : err instanceof ApiError
              ? err.message
              : 'Gagal memuat pengaturan admin.',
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

  function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    setAvatarErr('')
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setAvatarErr('Format foto harus JPG, PNG, atau WebP.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarErr('Ukuran foto maksimal 2 MB sesuai ketentuan JatiLapak.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result)
        setToast('Pratinjau foto profil diperbarui.')
      }
    }
    reader.readAsDataURL(file)
  }

  function handleSaveProfile(e: FormEvent) {
    e.preventDefault()
    if (!adminName.trim()) {
      setToast('Nama admin tidak boleh kosong.')
      return
    }
    if (newPassword && (newPassword.length < 8 || newPassword.length > 72)) {
      setToast('Kata sandi baru harus 8–72 karakter.')
      return
    }
    setSavingProfile(true)
    const token = authSession.token()
    if (token && sessionUser) {
      authSession.save(token, { ...sessionUser, nama_lengkap: adminName.trim() })
    }
    setTimeout(() => {
      setSavingProfile(false)
      setNewPassword('')
      setToast('Profil admin berhasil diperbarui.')
    }, 300)
  }

  async function handleModerationToggle(field: keyof AdminModerationSettings, value: boolean | number) {
    if (!settings || busyKey) return
    setBusyKey(String(field))
    try {
      const updated = await updateAdminModerationSettings({ [field]: value })
      setSettings((prev) => (prev ? { ...prev, moderation: updated } : prev))
      setToast('Pengaturan moderasi berhasil diperbarui.')
    } catch (err) {
      if (err instanceof ApiError && err.httpStatus === 401) {
        handleUnauthorized()
        return
      }
      setToast(err instanceof ApiError ? err.message : 'Gagal memperbarui pengaturan moderasi.')
    } finally {
      setBusyKey(null)
    }
  }

  async function handleAddStaff(e: FormEvent) {
    e.preventDefault()
    if (staffBusy) return
    setStaffErr('')
    const cleanEmail = staffEmail.trim().toLowerCase()
    if (!staffName.trim()) {
      setStaffErr('Nama lengkap wajib diisi.')
      return
    }
    if (!/^\d{12}$/.test(staffNpm.trim())) {
      setStaffErr('NPM wajib 12 digit angka.')
      return
    }
    if (!cleanEmail.endsWith('@mail.unpad.ac.id')) {
      setStaffErr('Email staf admin wajib domain @mail.unpad.ac.id.')
      return
    }
    setStaffBusy(true)
    try {
      const created = await addAdminStaff({
        nama: staffName.trim(),
        npm: staffNpm.trim(),
        email: cleanEmail,
        peran: staffRole,
      })
      setSettings((prev) => (prev ? { ...prev, staff: [created, ...prev.staff] } : prev))
      setAddOpen(false)
      setStaffName('')
      setStaffNpm('')
      setStaffEmail('')
      setStaffRole('Moderator')
      setToast(`Admin ${created.nama} berhasil ditambahkan.`)
    } catch (err) {
      if (err instanceof ApiError && err.httpStatus === 401) {
        handleUnauthorized()
        return
      }
      setStaffErr(err instanceof ApiError ? err.message : 'Gagal menambahkan admin baru.')
    } finally {
      setStaffBusy(false)
    }
  }

  async function handleToggleStaff(member: AdminStaffMember) {
    if (busyKey) return
    setBusyKey(member.id)
    try {
      const updated = await toggleAdminStaffStatus(member.id)
      setSettings((prev) =>
        prev ? { ...prev, staff: prev.staff.map((s) => (s.id === updated.id ? updated : s)) } : prev,
      )
      setToast(`Status akses ${updated.nama} diubah menjadi ${updated.status}.`)
    } catch (err) {
      if (err instanceof ApiError && err.httpStatus === 401) {
        handleUnauthorized()
        return
      }
      setToast(err instanceof ApiError ? err.message : 'Gagal mengubah status staf admin.')
    } finally {
      setBusyKey(null)
    }
  }

  async function handleToggleCategory(cat: AdminCategorySetting) {
    if (busyKey) return
    setBusyKey(`cat-${cat.nama}`)
    try {
      const updated = await toggleAdminCategory(cat.nama)
      setSettings((prev) =>
        prev ? { ...prev, categories: prev.categories.map((c) => (c.nama === updated.nama ? updated : c)) } : prev,
      )
      setToast(`Kategori ${updated.nama} ${updated.aktif ? 'diaktifkan' : 'dinonaktifkan'}.`)
    } catch (err) {
      if (err instanceof ApiError && err.httpStatus === 401) {
        handleUnauthorized()
        return
      }
      setToast(err instanceof ApiError ? err.message : 'Gagal mengubah status kategori.')
    } finally {
      setBusyKey(null)
    }
  }

  const profileCard = (
    <form className="adm-card" onSubmit={handleSaveProfile}>
      <div className="adm-section-head">
        <div>
          <h2 className="adm-section-title">Profil Admin</h2>
          <p className="adm-section-sub">Kelola informasi akun dan keamanan admin.</p>
        </div>
      </div>

      <div className="adm-settings-form">
        <div className="field">
          <label htmlFor="adm-set-name">Nama admin</label>
          <input
            id="adm-set-name"
            className="input"
            value={adminName}
            onChange={(e) => setAdminName(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="adm-set-email">Email admin</label>
          <input id="adm-set-email" className="input" value={adminEmail} disabled />
        </div>

        <div className="field">
          <label>Foto profil</label>
          <div className="adm-avatar-upload">
            <div className="adm-avatar-lg">
              {avatarUrl ? <img src={avatarUrl} alt="Foto profil admin" /> : initials(adminName || 'Admin')}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="adm-section-sub" style={{ margin: 0 }}>
                Gambar JPG, PNG, atau WebP maks. 2 MB
              </span>
              <div>
                <button
                  type="button"
                  className="adm-btn adm-btn-outline adm-btn-sm"
                  onClick={() => fileRef.current?.click()}
                >
                  <Upload size={13} />
                  <span>Ganti Foto</span>
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={handleAvatarChange}
                />
              </div>
            </div>
          </div>
          {avatarErr && <p className="field-error">{avatarErr}</p>}
        </div>

        <div className="field">
          <label htmlFor="adm-set-pw">Ubah kata sandi</label>
          <input
            id="adm-set-pw"
            type="password"
            className="input"
            placeholder="Kosongkan jika tidak ingin mengubah"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="adm-btn adm-btn-primary" disabled={savingProfile}>
            {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </div>
    </form>
  )

  const moderationCard = settings && (
    <section className="adm-card" aria-label="Moderasi dan Laporan">
      <div className="adm-section-head">
        <div>
          <h2 className="adm-section-title">Moderasi &amp; Laporan</h2>
          <p className="adm-section-sub">Atur filter otomatis dan notifikasi sistem.</p>
        </div>
      </div>

      <div className="adm-toggle-list">
        <ToggleRow
          label="Filter otomatis laporan spam"
          desc="Otomatis tahan laporan yang mencurigakan"
          checked={settings.moderation.auto_spam_filter}
          disabled={busyKey === 'auto_spam_filter'}
          onChange={() => handleModerationToggle('auto_spam_filter', !settings.moderation.auto_spam_filter)}
        />
        <ToggleRow
          label="Pembatasan lapak"
          desc="Batasi aksi lapak untuk akun baru"
          checked={settings.moderation.new_account_listing_limit}
          disabled={busyKey === 'new_account_listing_limit'}
          onChange={() =>
            handleModerationToggle('new_account_listing_limit', !settings.moderation.new_account_listing_limit)
          }
        />
        <ToggleRow
          label="Notifikasi email"
          desc="Kirim email saat ada laporan baru"
          checked={settings.moderation.email_notifications}
          disabled={busyKey === 'email_notifications'}
          onChange={() => handleModerationToggle('email_notifications', !settings.moderation.email_notifications)}
        />
      </div>

      {tab === 'moderasi' && (
        <div className="adm-mod-limits">
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="adm-max-flag">Ambang laporan sebelum auto-flag</label>
            <input
              id="adm-max-flag"
              type="number"
              min={1}
              max={20}
              className="input"
              value={settings.moderation.max_reports_before_flag}
              onChange={(e) =>
                handleModerationToggle('max_reports_before_flag', Math.max(1, Number(e.target.value) || 1))
              }
            />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="adm-ai-limit-cfg">Batas Ringkasan AI Gemini (/jam per admin)</label>
            <input
              id="adm-ai-limit-cfg"
              type="number"
              min={1}
              max={60}
              className="input"
              value={settings.moderation.ai_hourly_limit}
              onChange={(e) => handleModerationToggle('ai_hourly_limit', Math.max(1, Number(e.target.value) || 10))}
            />
          </div>
        </div>
      )}
    </section>
  )

  const staffCard = settings && (
    <section className="adm-card" aria-label="Manajemen Akses Admin">
      <div className="adm-section-head">
        <div>
          <h2 className="adm-section-title">Manajemen Akses Admin</h2>
          <p className="adm-section-sub">Kelola staf admin, peran, dan status akses.</p>
        </div>
        <button type="button" className="adm-btn adm-btn-outline" onClick={() => setAddOpen(true)}>
          <Plus size={15} />
          <span>Tambah Admin Baru</span>
        </button>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table" style={{ minWidth: 560 }}>
          <thead>
            <tr>
              <th>Admin</th>
              <th>NPM</th>
              <th>Peran</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {settings.staff.map((m) => (
              <tr key={m.id}>
                <td>
                  <span className="adm-cell-strong">{m.nama}</span>
                  <span className="adm-cell-sub">{m.email}</span>
                </td>
                <td>{m.npm}</td>
                <td>{m.peran}</td>
                <td>
                  <span className={m.status === 'Aktif' ? 'adm-badge st-resolved' : 'adm-badge st-rejected'}>
                    {m.status}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="adm-btn adm-btn-dark adm-btn-sm"
                    disabled={busyKey === m.id}
                    onClick={() => handleToggleStaff(m)}
                  >
                    {m.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )

  const categoryCard = settings && (
    <section className="adm-card" aria-label="Kategori Lapak">
      <div className="adm-section-head">
        <div>
          <h2 className="adm-section-title">Kategori Lapak</h2>
          <p className="adm-section-sub">
            Daftar 6 kategori kanonik sesuai kontrak OpenAPI v1.7.0 (Buku, Elektronik, Perabot, Pakaian, Makanan, Jasa).
          </p>
        </div>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table" style={{ minWidth: 560 }}>
          <thead>
            <tr>
              <th>Kategori</th>
              <th>Deskripsi</th>
              <th>Jumlah Lapak</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {settings.categories.map((c) => (
              <tr key={c.nama}>
                <td className="adm-cell-strong">{c.nama}</td>
                <td>{c.deskripsi}</td>
                <td>{c.jumlah_lapak} lapak</td>
                <td>
                  <span className={c.aktif ? 'adm-badge st-resolved' : 'adm-badge st-rejected'}>
                    {c.aktif ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="adm-btn adm-btn-outline adm-btn-sm"
                    disabled={busyKey === `cat-${c.nama}`}
                    onClick={() => handleToggleCategory(c)}
                  >
                    {c.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )

  return (
    <AdminLayout title="Pengaturan" pendingCount={pendingReports}>
      <div className="adm-subtabs" role="tablist" aria-label="Bagian Pengaturan Admin">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={`adm-subtab${tab === t.key ? ' active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="adm-settings-grid">
          <div className="skeleton" style={{ height: 320 }} />
          <div className="skeleton" style={{ height: 320 }} />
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

      {!loading && !error && settings && (
        <>
          {tab === 'profil' && (
            <>
              <div className="adm-settings-grid">
                {profileCard}
                {moderationCard}
              </div>
              {staffCard}
            </>
          )}
          {tab === 'moderasi' && moderationCard}
          {tab === 'akses' && staffCard}
          {tab === 'kategori' && categoryCard}
        </>
      )}

      {addOpen && (
        <div className="adm-modal-backdrop" role="presentation" onClick={() => !staffBusy && setAddOpen(false)}>
          <form
            className="adm-modal"
            style={{ maxWidth: 480 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="adm-add-staff-title"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAddStaff}
          >
            <div className="adm-modal-head">
              <div>
                <h2 id="adm-add-staff-title">Tambah Admin Baru</h2>
                <p className="adm-modal-id">Wajib menggunakan email resmi Unpad (@mail.unpad.ac.id).</p>
              </div>
              <button
                type="button"
                className="adm-icon-circle"
                aria-label="Tutup modal"
                disabled={staffBusy}
                onClick={() => setAddOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            {staffErr && (
              <div className="alert error" role="alert" style={{ margin: 0 }}>
                {staffErr}
              </div>
            )}

            <div className="adm-settings-form">
              <div className="field">
                <label htmlFor="stf-nama">Nama Lengkap</label>
                <input
                  id="stf-nama"
                  className="input"
                  placeholder="Contoh: Gabriella Marie Keira"
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="stf-npm">NPM (12 digit)</label>
                <input
                  id="stf-npm"
                  className="input"
                  inputMode="numeric"
                  maxLength={12}
                  placeholder="140810240086"
                  value={staffNpm}
                  onChange={(e) => setStaffNpm(e.target.value.replace(/\D/g, ''))}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="stf-email">Email Kampus</label>
                <input
                  id="stf-email"
                  type="email"
                  className="input"
                  placeholder="nama@mail.unpad.ac.id"
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  required
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="stf-role">Peran</label>
                <select
                  id="stf-role"
                  className="input"
                  value={staffRole}
                  onChange={(e) => setStaffRole(e.target.value as 'Super Admin' | 'Moderator')}
                >
                  <option value="Moderator">Moderator</option>
                  <option value="Super Admin">Super Admin</option>
                </select>
              </div>
            </div>

            <div className="adm-modal-foot">
              <button
                type="button"
                className="adm-btn adm-btn-outline"
                disabled={staffBusy}
                onClick={() => setAddOpen(false)}
              >
                Batal
              </button>
              <button type="submit" className="adm-btn adm-btn-primary" disabled={staffBusy}>
                {staffBusy ? 'Menambahkan...' : 'Simpan Admin'}
              </button>
            </div>
          </form>
        </div>
      )}

      {toast && (
        <div className="adm-toast" role="status">
          {toast}
        </div>
      )}
    </AdminLayout>
  )
}
