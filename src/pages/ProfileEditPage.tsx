import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Camera, User } from 'react-feather'
import Button from '../components/Button'
import { changePassword, getProfile, updateProfile, uploadImage, validateImage, type UserProfile } from '../lib/api/profile'
import { ApiError } from '../lib/api/client'
import { authSession } from '../lib/session'
import { queryClient } from '../lib/queryClient'

export default function ProfileEditPage() {
  const navigate = useNavigate()
  const cached = authSession.user()
  const fileRef = useRef<HTMLInputElement>(null)

  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [nama, setNama] = useState(cached?.nama_lengkap ?? '')
  const [bio, setBio] = useState('')
  const [kontak, setKontak] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPw, setShowCurrentPw] = useState(false)
  const [showNewPw, setShowNewPw] = useState(false)
  const [showConfirmPw, setShowConfirmPw] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    getProfile()
      .then((p) => { if (cancelled) return; setProfile(p); setNama(p.nama_lengkap ?? ''); setBio(p.bio ?? ''); setKontak(p.kontak_darurat ?? '') })
      .catch((err) => {
        if (cancelled) return
        if (err instanceof ApiError && err.httpStatus === 401) { authSession.clear(); navigate('/login', { replace: true }); return }
        setError(err instanceof ApiError ? err.message : 'Gagal memuat profil.')
      })
    return () => { cancelled = true }
  }, [navigate])

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    const bad = validateImage(f)
    if (bad) { setError(bad); return }
    setError('')
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  async function save() {
    if (busy) return
    setError('')

    const wantsPasswordChange = Boolean(currentPassword || newPassword || confirmPassword)
    if (wantsPasswordChange) {
      if (!currentPassword) {
        setError('Masukkan kata sandi saat ini untuk mengubah kata sandi.')
        return
      }
      if (!newPassword) {
        setError('Masukkan kata sandi baru.')
        return
      }
      const newPwBytes = new TextEncoder().encode(newPassword).length
      if ([...newPassword].length < 8 || newPwBytes > 72) {
        setError('Kata sandi baru wajib 8-72 karakter.')
        return
      }
      if (newPassword !== confirmPassword) {
        setError('Konfirmasi kata sandi baru tidak cocok.')
        return
      }
      if (newPassword === currentPassword) {
        setError('Kata sandi baru tidak boleh sama dengan kata sandi saat ini.')
        return
      }
    }

    const nextNama = nama.trim()
    if ([...nextNama].length < 2 || [...nextNama].length > 100) {
      setError('Nama lengkap wajib 2-100 karakter.')
      return
    }

    const nextBio = bio.trim() || null
    const nextKontak = kontak.trim() || null
    const origNama = (profile?.nama_lengkap ?? cached?.nama_lengkap ?? '').trim()
    const origBio = (profile?.bio ?? '').trim() || null
    const origKontak = (profile?.kontak_darurat ?? '').trim() || null
    const profileChanged = Boolean(file) || nextNama !== origNama || nextBio !== origBio || nextKontak !== origKontak

    setBusy(true)
    try {
      if (wantsPasswordChange) {
        await changePassword({ current_password: currentPassword, new_password: newPassword })
      }
      if (profileChanged || !wantsPasswordChange) {
        let photoUrl = profile?.foto_profil_url ?? null
        if (file) photoUrl = (await uploadImage(file, 'profile')).url
        const updated = await updateProfile({
          nama_lengkap: nextNama,
          foto_profil_url: photoUrl,
          bio: nextBio,
          kontak_darurat: nextKontak,
        })
        authSession.updateUser({ nama_lengkap: updated.nama_lengkap })
        void queryClient.invalidateQueries({ queryKey: ['profile'] })
      }

      const notice = wantsPasswordChange && profileChanged
        ? 'Profil dan kata sandi berhasil diperbarui.'
        : wantsPasswordChange
          ? 'Kata sandi berhasil diperbarui.'
          : 'Profil berhasil diperbarui.'

      navigate('/profil', { replace: true, state: { notice } })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menyimpan perubahan. Coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  const shown = preview || profile?.foto_profil_url

  return (
    <div className="app-shell">
      <header className="detail-header">
        <button className="icon-plain" aria-label="Kembali" onClick={() => navigate('/profil')}>
          <ArrowLeft size={24} color="#110E0F" />
        </button>
        <h1>Informasi Akun</h1>
        <span />
      </header>

      <main className="edit-main">
        <div className="edit-avatar-wrap">
          <div className="prof-avatar big">
            {shown ? <img src={shown} alt="Foto profil" /> : <User size={56} color="#C1082E" fill="#C1082E" />}
          </div>
          <button className="cam-btn" aria-label="Ganti foto profil" onClick={() => fileRef.current?.click()}>
            <Camera size={16} color="#110E0F" />
          </button>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onPick} />
        </div>

        <div className="edit-field">
          <label htmlFor="nama">Nama Lengkap</label>
          <div className="edit-input">
            <input
              id="nama"
              maxLength={100}
              placeholder="Masukkan nama lengkap"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
            />
          </div>
        </div>
        <div className="edit-field">
          <label htmlFor="npm">NPM Mahasiswa</label>
          <div className="edit-input locked"><input id="npm" readOnly value={profile?.npm ?? cached?.npm ?? ''} /></div>
        </div>
        <div className="edit-field">
          <label htmlFor="email">Email Kampus Unpad</label>
          <div className="edit-input locked"><input id="email" readOnly value={profile?.email_kampus ?? cached?.email_kampus ?? ''} /></div>
        </div>

        <div className="edit-field">
          <label htmlFor="bio">Deskripsi Singkat</label>
          <textarea id="bio" className="edit-textarea" maxLength={500} placeholder="Ceritakan sedikit tentang kamu"
            value={bio} onChange={(e) => setBio(e.target.value)} />
          <small>{bio.length}/500</small>
        </div>
        <div className="edit-field">
          <label htmlFor="kontak">Kontak Darurat</label>
          <div className="edit-input"><input id="kontak" maxLength={30} inputMode="tel" placeholder="Nomor yang bisa dihubungi"
            value={kontak} onChange={(e) => setKontak(e.target.value)} /></div>
        </div>

        <section className="edit-pw-section" aria-label="Ubah Kata Sandi">
          <h2 className="edit-pw-title">Ubah Kata Sandi</h2>
          <p className="edit-pw-hint">Kosongkan bagian ini jika tidak ingin mengubah kata sandi.</p>

          <div className="edit-field">
            <label htmlFor="current-pw">Kata Sandi Saat Ini</label>
            <div className="edit-input">
              <input
                id="current-pw"
                type={showCurrentPw ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Masukkan kata sandi saat ini"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
              <button type="button" className="edit-pw-toggle" onClick={() => setShowCurrentPw((s) => !s)}>
                {showCurrentPw ? 'Sembunyi' : 'Lihat'}
              </button>
            </div>
          </div>

          <div className="edit-field">
            <label htmlFor="new-pw">Kata Sandi Baru</label>
            <div className="edit-input">
              <input
                id="new-pw"
                type={showNewPw ? 'text' : 'password'}
                autoComplete="new-password"
                maxLength={72}
                placeholder="Minimal 8 karakter"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <button type="button" className="edit-pw-toggle" onClick={() => setShowNewPw((s) => !s)}>
                {showNewPw ? 'Sembunyi' : 'Lihat'}
              </button>
            </div>
          </div>

          <div className="edit-field">
            <label htmlFor="confirm-pw">Konfirmasi Kata Sandi Baru</label>
            <div className="edit-input">
              <input
                id="confirm-pw"
                type={showConfirmPw ? 'text' : 'password'}
                autoComplete="new-password"
                maxLength={72}
                placeholder="Ulangi kata sandi baru"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <button type="button" className="edit-pw-toggle" onClick={() => setShowConfirmPw((s) => !s)}>
                {showConfirmPw ? 'Sembunyi' : 'Lihat'}
              </button>
            </div>
          </div>
        </section>

        {error && <p className="field-error" role="alert">{error}</p>}

        <div className="edit-actions">
          <Button variant="outline" type="button" onClick={() => navigate('/profil')} disabled={busy}>Batal</Button>
          <Button type="button" loading={busy} onClick={save}>Simpan</Button>
        </div>
      </main>
    </div>
  )
}
