const UNPAD_EMAIL_RE = /^[a-z0-9](?:[a-z0-9._-]*[a-z0-9])?@mail\.unpad\.ac\.id$/

export const validateEmail = (v: string) => {
  const clean = v.trim().toLowerCase()
  if (!clean) return 'Email wajib diisi'
  if (!clean.endsWith('@mail.unpad.ac.id'))
    return 'Gunakan email kampus @mail.unpad.ac.id'
  const local = clean.slice(0, clean.indexOf('@'))
  if (local.includes('+'))
    return 'Email tidak boleh menggunakan alias (+)'
  if (clean.length > 100 || local.includes('..') || !UNPAD_EMAIL_RE.test(clean))
    return 'Format email @mail.unpad.ac.id tidak valid'
}

export const validateNpm = (v: string) => {
  if (!v) return 'NPM wajib diisi'
  if (!/^\d{12}$/.test(v)) return 'NPM harus tepat 12 digit angka'
}

export const validatePassword = (v: string) => {
  if (!v) return 'Kata sandi wajib diisi'
  if (v.length < 8 || v.length > 72) return 'Kata sandi minimal 8 karakter'
}

export const validateConfirm = (pw: string, v: string) => {
  if (!v) return 'Konfirmasi kata sandi wajib diisi'
  if (v !== pw) return 'Konfirmasi tidak cocok'
}

export const validateRequired = (label: string) => (v: string) =>
  v.trim() ? undefined : `${label} wajib diisi`