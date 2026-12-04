// CONTOH untuk pengembangan. Lengkapi dan verifikasi dengan data resmi Unpad sebelum rilis.
export const FAKULTAS_PRODI: Record<string, string[]> = {
  'Fakultas Matematika dan Ilmu Pengetahuan Alam': ['Matematika', 'Statistika', 'Fisika', 'Kimia', 'Biologi', 'Geofisika', 'Teknik Informatika', 'Teknik Elektro', 'Ilmu Aktuaria'],
  'Fakultas Ekonomi dan Bisnis': ['Ilmu Ekonomi', 'Manajemen', 'Akuntansi', 'Ekonomi Islam', 'Bisnis Digital'],
  'Fakultas Hukum': ['Ilmu Hukum'],
  'Fakultas Ilmu Sosial dan Ilmu Politik': ['Administrasi Publik', 'Administrasi Bisnis', 'Hubungan Internasional', 'Ilmu Kesejahteraan Sosial', 'Ilmu Pemerintahan', 'Antropologi', 'Sosiologi', 'Ilmu Politik'],
  'Fakultas Ilmu Budaya': ['Sastra Indonesia', 'Sastra Sunda', 'Ilmu Sejarah', 'Sastra Inggris', 'Sastra Perancis', 'Sastra Jepang', 'Sastra Rusia', 'Sastra Jerman', 'Sastra Arab'],
  'Fakultas Ilmu Komunikasi': ['Ilmu Komunikasi', 'Ilmu Perpustakaan', 'Hubungan Masyarakat', 'Jurnalistik', 'Manajemen Komunikasi', 'Televisi dan Film'],
  'Fakultas Psikologi': ['Psikologi'],
  'Fakultas Pertanian': ['Agroteknologi', 'Agribisnis'],
  'Fakultas Peternakan': ['Ilmu Peternakan'],
  'Fakultas Perikanan dan Ilmu Kelautan': ['Perikanan', 'Ilmu Kelautan'],
  'Fakultas Teknologi Industri Pertanian': ['Teknik Pertanian', 'Teknologi Pangan', 'Teknologi Industri Pertanian'],
  'Fakultas Teknik Geologi': ['Teknik Geologi'],
  'Fakultas Farmasi': ['Farmasi'],
  'Fakultas Kedokteran': ['Pendidikan Dokter', 'Kedokteran Hewan'],
  'Fakultas Kedokteran Gigi': ['Kedokteran Gigi'],
  'Fakultas Keperawatan': ['Keperawatan'],
}

export const FAKULTAS = Object.keys(FAKULTAS_PRODI)

// "Lainnya" selalu tersedia agar pendaftaran tidak buntu bila prodi belum terdaftar.
export const prodiFor = (fakultas: string) =>
  fakultas ? [...(FAKULTAS_PRODI[fakultas] ?? []), 'Lainnya'] : []