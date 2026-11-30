import type {
  AdminCategorySetting,
  AdminListing,
  AdminModerationSettings,
  AdminOverviewData,
  AdminReport,
  AdminSettingsData,
  AdminStaffData,
  AdminStaffMember,
  AdminTransaction,
  AdminTransactionSummary,
  AdminUser,
  AiSummaryData,
  ModerationAction,
  ReportPartyInfo,
  ReportProductInfo,
  ReportStatus,
  ReportTargetType,
  UserVerificationStatus,
} from './admin'

export interface MockAdminResult {
  status: number
  message: string
  data?: unknown
  code?: string
}

const USERS: Record<string, ReportPartyInfo> = {
  'u-rafi': {
    user_id: '5529734c-1111-4458-b8b3-78fd6247a001',
    nama_lengkap: 'Rafi Pratama',
    npm: '140810240012',
    email_kampus: 'rafi24001@mail.unpad.ac.id',
    fakultas: 'FMIPA',
    program_studi: 'Teknik Informatika',
    status_verifikasi: 'verified',
  },
  'u-nadia': {
    user_id: '5529734c-1111-4458-b8b3-78fd6247a002',
    nama_lengkap: 'Nadia Putri Maharani',
    npm: '120310240045',
    email_kampus: 'nadia24002@mail.unpad.ac.id',
    fakultas: 'FEB',
    program_studi: 'Akuntansi',
    status_verifikasi: 'verified',
  },
  'u-ayu': {
    user_id: '5529734c-1111-4458-b8b3-78fd6247a003',
    nama_lengkap: 'Ayu Lestari',
    npm: '170110240028',
    email_kampus: 'ayu24003@mail.unpad.ac.id',
    fakultas: 'FISIP',
    program_studi: 'Administrasi Publik',
    status_verifikasi: 'verified',
  },
  'u-farhan': {
    user_id: '5529734c-1111-4458-b8b3-78fd6247a004',
    nama_lengkap: 'Farhan Rizky Maulana',
    npm: '140810230067',
    email_kampus: 'farhan23004@mail.unpad.ac.id',
    fakultas: 'FMIPA',
    program_studi: 'Statistika',
    status_verifikasi: 'verified',
  },
  'u-salsa': {
    user_id: '5529734c-1111-4458-b8b3-78fd6247a005',
    nama_lengkap: 'Salsa Amelia Zahra',
    npm: '210110240091',
    email_kampus: 'salsa24005@mail.unpad.ac.id',
    fakultas: 'FIKOM',
    program_studi: 'Ilmu Komunikasi',
    status_verifikasi: 'verified',
  },
  'u-dina': {
    user_id: '5529734c-1111-4458-b8b3-78fd6247a006',
    nama_lengkap: 'Dina Wulandari',
    npm: '190110240019',
    email_kampus: 'dina24006@mail.unpad.ac.id',
    fakultas: 'Psikologi',
    program_studi: 'Psikologi',
    status_verifikasi: 'verified',
  },
  'u-bima': {
    user_id: '5529734c-2222-4458-b8b3-78fd6247b101',
    nama_lengkap: 'Bima Nugraha',
    npm: '140410230088',
    email_kampus: 'bima23088@mail.unpad.ac.id',
    fakultas: 'FMIPA',
    program_studi: 'Fisika',
    status_verifikasi: 'verified',
  },
  'u-dimas': {
    user_id: '5529734c-2222-4458-b8b3-78fd6247b102',
    nama_lengkap: 'Dimas Aditya Putra',
    npm: '110110220114',
    email_kampus: 'dimas22114@mail.unpad.ac.id',
    fakultas: 'Hukum',
    program_studi: 'Ilmu Hukum',
    status_verifikasi: 'verified',
  },
  'u-lutfi': {
    user_id: '5529734c-2222-4458-b8b3-78fd6247b103',
    nama_lengkap: 'Lutfi Rahman',
    npm: '150510240053',
    email_kampus: 'lutfi24053@mail.unpad.ac.id',
    fakultas: 'Pertanian',
    program_studi: 'Agroteknologi',
    status_verifikasi: 'verified',
  },
  'u-kevin': {
    user_id: '5529734c-2222-4458-b8b3-78fd6247b104',
    nama_lengkap: 'Kevin Pratama',
    npm: '120210240072',
    email_kampus: 'kevin24072@mail.unpad.ac.id',
    fakultas: 'FEB',
    program_studi: 'Manajemen',
    status_verifikasi: 'blocked',
  },
  'u-bagas': {
    user_id: '5529734c-2222-4458-b8b3-78fd6247b105',
    nama_lengkap: 'Bagas Mahendra',
    npm: '270110230031',
    email_kampus: 'bagas23031@mail.unpad.ac.id',
    fakultas: 'FTG',
    program_studi: 'Teknik Geologi',
    status_verifikasi: 'verified',
  },
}

const PRODUCTS: Record<string, ReportProductInfo> = {
  'p-calc': {
    product_id: '3d0f4a8e-1111-4222-8333-944455550001',
    judul_produk: 'Kalkulator Casio FX-991EX ClassWiz',
    kategori: 'Elektronik',
    harga: 185000,
    status_stok: 'Available',
    deleted_at: null,
  },
  'p-kipas': {
    product_id: '3d0f4a8e-1111-4222-8333-944455550002',
    judul_produk: 'Kipas Angin Kos Miyako 12 Inch',
    kategori: 'Perabot',
    harga: 120000,
    status_stok: 'Available',
    deleted_at: null,
  },
  'p-joki': {
    product_id: '3d0f4a8e-1111-4222-8333-944455550003',
    judul_produk: 'Jasa Joki Tugas & Ujian Kalkulus Cepat',
    kategori: 'Jasa',
    harga: 150000,
    status_stok: 'Available',
    deleted_at: null,
  },
  'p-promo': {
    product_id: '3d0f4a8e-1111-4222-8333-944455550004',
    judul_produk: 'Promo Pinjol & Paylater Cair 5 Menit Jatinangor',
    kategori: 'Jasa',
    harga: 10000,
    status_stok: 'Available',
    deleted_at: '2026-11-24T10:15:00Z',
  },
  'p-buku': {
    product_id: '3d0f4a8e-1111-4222-8333-944455550005',
    judul_produk: 'Buku Kalkulus Purcell Edisi 9 + Kunci',
    kategori: 'Buku',
    harga: 85000,
    status_stok: 'Available',
    deleted_at: null,
  },
}

const PROOF_PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="220" viewBox="0 0 560 220">
      <rect width="560" height="220" rx="10" fill="#f8fafc" stroke="#d9d9d9"/>
      <rect x="20" y="18" width="520" height="26" rx="6" fill="#fdecef"/>
      <text x="32" y="36" font-family="sans-serif" font-size="12" fill="#c1082e" font-weight="700">Tangkapan Layar Bukti Chat / Listing — JatiLapak</text>
      <rect x="20" y="58" width="340" height="32" rx="8" fill="#ffffff" stroke="#e5e7eb"/>
      <text x="32" y="79" font-family="sans-serif" font-size="12" fill="#111111">"Transfer DP dulu Rp 50.000 baru bisa COD di Gerlam ya kak"</text>
      <rect x="180" y="102" width="360" height="32" rx="8" fill="#c1082e"/>
      <text x="192" y="123" font-family="sans-serif" font-size="12" fill="#ffffff">"Bukannya JatiLapak bayar langsung saat COD di kampus?"</text>
      <rect x="20" y="146" width="380" height="32" rx="8" fill="#ffffff" stroke="#e5e7eb"/>
      <text x="32" y="167" font-family="sans-serif" font-size="12" fill="#111111">"Wajib DP dulu, link pembayaran ada di bio WA saya..."</text>
      <text x="20" y="204" font-family="sans-serif" font-size="10" fill="#6b6b6b">Lampiran Cloudinary (Mock) · Dilaporkan melalui In-Web Chat JatiLapak</text>
    </svg>`,
  )

let reportsState: AdminReport[] = [
  {
    report_id: 'rep-20462-0001-4a2b-8c3d-0e1f2a3b0001',
    display_code: '#20462',
    reporter_user_id: USERS['u-rafi'].user_id,
    reported_user_id: USERS['u-bima'].user_id,
    reported_product_id: PRODUCTS['p-calc'].product_id,
    target_type: 'product',
    target_id: PRODUCTS['p-calc'].product_id,
    alasan: 'Penipuan',
    deskripsi_laporan:
      'Penjual meminta transfer DP Rp 50.000 sebelum COD di Gerlam Unpad dengan alasan booking barang, padahal aturan JatiLapak pembayaran dilakukan langsung saat serah terima.',
    bukti_foto_url: PROOF_PLACEHOLDER,
    status_laporan: 'Pending',
    tanggal_laporan: '2026-11-26T14:22:00Z',
    resolved_by: null,
    action_taken: null,
    executed_at: null,
    reporter: USERS['u-rafi'],
    reported_user: USERS['u-bima'],
    reported_product: PRODUCTS['p-calc'],
  },
  {
    report_id: 'rep-45169-0002-4a2b-8c3d-0e1f2a3b0002',
    display_code: '#45169',
    reporter_user_id: USERS['u-nadia'].user_id,
    reported_user_id: USERS['u-bima'].user_id,
    reported_product_id: PRODUCTS['p-calc'].product_id,
    target_type: 'product',
    target_id: PRODUCTS['p-calc'].product_id,
    alasan: 'Penipuan',
    deskripsi_laporan:
      'Foto kalkulator yang dipasang sama persis dengan foto dari toko online lain. Saat diajak COD di Perpuspus Kandaga, penjual menolak dan terus memaksa transfer duluan.',
    bukti_foto_url: PROOF_PLACEHOLDER,
    status_laporan: 'Pending',
    tanggal_laporan: '2026-11-26T11:05:00Z',
    resolved_by: null,
    action_taken: null,
    executed_at: null,
    reporter: USERS['u-nadia'],
    reported_user: USERS['u-bima'],
    reported_product: PRODUCTS['p-calc'],
  },
  {
    report_id: 'rep-34304-0003-4a2b-8c3d-0e1f2a3b0003',
    display_code: '#34304',
    reporter_user_id: USERS['u-ayu'].user_id,
    reported_user_id: USERS['u-dimas'].user_id,
    reported_product_id: PRODUCTS['p-joki'].product_id,
    target_type: 'product',
    target_id: PRODUCTS['p-joki'].product_id,
    alasan: 'Barang Terlarang',
    deskripsi_laporan:
      'Listing menawarkan jasa joki ujian dan tugas kuliah yang melanggar kode etik akademik Unpad serta Syarat & Ketentuan JatiLapak.',
    bukti_foto_url: null,
    status_laporan: 'Reviewed',
    tanggal_laporan: '2026-11-25T16:40:00Z',
    resolved_by: null,
    action_taken: null,
    executed_at: null,
    reporter: USERS['u-ayu'],
    reported_user: USERS['u-dimas'],
    reported_product: PRODUCTS['p-joki'],
  },
  {
    report_id: 'rep-17188-0004-4a2b-8c3d-0e1f2a3b0004',
    display_code: '#17188',
    reporter_user_id: USERS['u-farhan'].user_id,
    reported_user_id: USERS['u-lutfi'].user_id,
    reported_product_id: null,
    target_type: 'user',
    target_id: USERS['u-lutfi'].user_id,
    alasan: 'Spam',
    deskripsi_laporan:
      'Akun mengirim pesan broadcast promosi grup eksternal berkali-kali lewat fitur chat produk tanpa bermaksud membeli barang.',
    bukti_foto_url: PROOF_PLACEHOLDER,
    status_laporan: 'Pending',
    tanggal_laporan: '2026-11-25T09:15:00Z',
    resolved_by: null,
    action_taken: null,
    executed_at: null,
    reporter: USERS['u-farhan'],
    reported_user: USERS['u-lutfi'],
    reported_product: null,
  },
  {
    report_id: 'rep-58825-0005-4a2b-8c3d-0e1f2a3b0005',
    display_code: '#58825',
    reporter_user_id: USERS['u-salsa'].user_id,
    reported_user_id: USERS['u-lutfi'].user_id,
    reported_product_id: null,
    target_type: 'user',
    target_id: USERS['u-lutfi'].user_id,
    alasan: 'Spam',
    deskripsi_laporan:
      'Spam chat promosi link luar di lapak kipas angin dan buku kuliah saya. Sudah diperingatkan tapi tetap mengirim pesan berulang.',
    bukti_foto_url: null,
    status_laporan: 'Reviewed',
    tanggal_laporan: '2026-11-24T19:50:00Z',
    resolved_by: null,
    action_taken: null,
    executed_at: null,
    reporter: USERS['u-salsa'],
    reported_user: USERS['u-lutfi'],
    reported_product: null,
  },
  {
    report_id: 'rep-44122-0006-4a2b-8c3d-0e1f2a3b0006',
    display_code: '#44122',
    reporter_user_id: USERS['u-dina'].user_id,
    reported_user_id: USERS['u-lutfi'].user_id,
    reported_product_id: null,
    target_type: 'user',
    target_id: USERS['u-lutfi'].user_id,
    alasan: 'Akun Fiktif',
    deskripsi_laporan:
      'Identitas angkatan dan prodi mencurigakan, tidak merespons saat ditanya lokasi COD kampus dan hanya menyebar tautan promosi.',
    bukti_foto_url: null,
    status_laporan: 'Pending',
    tanggal_laporan: '2026-11-24T13:10:00Z',
    resolved_by: null,
    action_taken: null,
    executed_at: null,
    reporter: USERS['u-dina'],
    reported_user: USERS['u-lutfi'],
    reported_product: null,
  },
  {
    report_id: 'rep-89094-0007-4a2b-8c3d-0e1f2a3b0007',
    display_code: '#89094',
    reporter_user_id: USERS['u-rafi'].user_id,
    reported_user_id: USERS['u-kevin'].user_id,
    reported_product_id: PRODUCTS['p-promo'].product_id,
    target_type: 'product',
    target_id: PRODUCTS['p-promo'].product_id,
    alasan: 'Spam',
    deskripsi_laporan:
      'Mengunggah iklan pinjaman online ilegal yang tidak berhubungan dengan jual-beli kebutuhan mahasiswa Unpad.',
    bukti_foto_url: null,
    status_laporan: 'Resolved',
    tanggal_laporan: '2026-11-23T10:30:00Z',
    resolved_by: 'admin-mock-1',
    action_taken: 'Delete_Listing',
    executed_at: '2026-11-23T10:38:00Z',
    reporter: USERS['u-rafi'],
    reported_user: USERS['u-kevin'],
    reported_product: PRODUCTS['p-promo'],
  },
  {
    report_id: 'rep-85252-0008-4a2b-8c3d-0e1f2a3b0008',
    display_code: '#85252',
    reporter_user_id: USERS['u-nadia'].user_id,
    reported_user_id: USERS['u-kevin'].user_id,
    reported_product_id: null,
    target_type: 'user',
    target_id: USERS['u-kevin'].user_id,
    alasan: 'Akun Fiktif',
    deskripsi_laporan:
      'Akun berulang kali mengunggah listing spam pinjol dan tidak bisa ditemui untuk COD di kampus.',
    bukti_foto_url: null,
    status_laporan: 'Resolved',
    tanggal_laporan: '2026-11-22T15:12:00Z',
    resolved_by: 'admin-mock-1',
    action_taken: 'Block_User',
    executed_at: '2026-11-22T15:20:00Z',
    reporter: USERS['u-nadia'],
    reported_user: USERS['u-kevin'],
    reported_product: null,
  },
  {
    report_id: 'rep-61209-0009-4a2b-8c3d-0e1f2a3b0009',
    display_code: '#61209',
    reporter_user_id: USERS['u-ayu'].user_id,
    reported_user_id: USERS['u-bagas'].user_id,
    reported_product_id: PRODUCTS['p-buku'].product_id,
    target_type: 'product',
    target_id: PRODUCTS['p-buku'].product_id,
    alasan: 'Penipuan',
    deskripsi_laporan:
      'Awalnya mengira buku bajakan, namun setelah dicek ulang saat COD di Kantin PPBS ternyata buku asli edisi lama yang sesuai deskripsi.',
    bukti_foto_url: null,
    status_laporan: 'Rejected',
    tanggal_laporan: '2026-11-21T08:45:00Z',
    resolved_by: 'admin-mock-1',
    action_taken: null,
    executed_at: '2026-11-21T09:10:00Z',
    reporter: USERS['u-ayu'],
    reported_user: USERS['u-bagas'],
    reported_product: PRODUCTS['p-buku'],
  },
  {
    report_id: 'rep-72310-0010-4a2b-8c3d-0e1f2a3b0010',
    display_code: '#72310',
    reporter_user_id: USERS['u-salsa'].user_id,
    reported_user_id: USERS['u-bagas'].user_id,
    reported_product_id: PRODUCTS['p-kipas'].product_id,
    target_type: 'product',
    target_id: PRODUCTS['p-kipas'].product_id,
    alasan: 'Penipuan',
    deskripsi_laporan:
      'Kondisi kipas angin ditulis mulus seperti baru, tetapi saat dicek tombol kecepatan nomor 3 tidak berfungsi.',
    bukti_foto_url: null,
    status_laporan: 'Pending',
    tanggal_laporan: '2026-11-26T08:05:00Z',
    resolved_by: null,
    action_taken: null,
    executed_at: null,
    reporter: USERS['u-salsa'],
    reported_user: USERS['u-bagas'],
    reported_product: PRODUCTS['p-kipas'],
  },
]

export function getMockAdminOverview(currentReports: AdminReport[] = reportsState): AdminOverviewData {
  const aktif = currentReports.filter((r) => r.status_laporan === 'Pending' || r.status_laporan === 'Reviewed').length
  const tindakan = currentReports.filter((r) => r.status_laporan === 'Resolved' || r.status_laporan === 'Rejected').length
  return {
    total_pengguna: 318,
    total_lapak_aktif: 142,
    total_laporan_aktif: aktif,
    total_tindakan: 24 + tindakan,
    tren_pengguna_baru: [
      { tanggal: '21/11', nilai: 14 },
      { tanggal: '22/11', nilai: 22 },
      { tanggal: '23/11', nilai: 19 },
      { tanggal: '24/11', nilai: 28 },
      { tanggal: '25/11', nilai: 34 },
      { tanggal: '26/11', nilai: 41 },
    ],
    tren_lapak_aktif: [
      { tanggal: '21/11', nilai: 96 },
      { tanggal: '22/11', nilai: 108 },
      { tanggal: '23/11', nilai: 115 },
      { tanggal: '24/11', nilai: 124 },
      { tanggal: '25/11', nilai: 135 },
      { tanggal: '26/11', nilai: 142 },
    ],
    tren_laporan_masuk: [
      { tanggal: '21/11', nilai: 2 },
      { tanggal: '22/11', nilai: 4 },
      { tanggal: '23/11', nilai: 3 },
      { tanggal: '24/11', nilai: 6 },
      { tanggal: '25/11', nilai: 5 },
      { tanggal: '26/11', nilai: aktif },
    ],
  }
}

function buildAiSummary(targetType: ReportTargetType, targetId: string, limit = 20): AiSummaryData {
  const matched = reportsState
    .filter((r) => r.target_type === targetType && r.target_id === targetId)
    .slice(0, Math.min(100, Math.max(1, limit)))

  const reasons = [...new Set(matched.map((m) => m.alasan))]
  const count = matched.length
  const sample = matched[0]
  const targetName =
    targetType === 'product'
      ? sample?.reported_product?.judul_produk ?? `Produk ${targetId.slice(0, 8)}`
      : sample?.reported_user?.nama_lengkap ?? `Akun ${targetId.slice(0, 8)}`

  if (count === 0) {
    return {
      summary_text: `Belum ditemukan laporan yang tercatat untuk target ${targetName}.`,
      patterns: ['Tidak ada pola pelanggaran berulang pada target ini.'],
      recommended_actions: ['Pertahankan pemantauan standar tanpa tindakan moderasi.'],
      generated_at: new Date().toISOString(),
      model: 'gemini-2.5-flash',
    }
  }

  const hasFraud = reasons.includes('Penipuan')
  const hasSpam = reasons.includes('Spam')
  const hasProhibited = reasons.includes('Barang Terlarang')

  const patterns: string[] = []
  if (hasFraud) patterns.push('Permintaan transfer DP di luar mekanisme COD langsung di kampus Unpad.')
  if (hasFraud && count >= 2) patterns.push(`Dilaporkan oleh ${count} mahasiswa berbeda dengan kronologi yang konsisten.`)
  if (hasSpam) patterns.push('Pengiriman pesan promosi/tautan eksternal berulang di ruang chat produk lain.')
  if (hasProhibited) patterns.push('Penawaran layanan yang melanggar kode etik akademik dan T&C JatiLapak.')
  if (reasons.includes('Akun Fiktif')) patterns.push('Indikasi akun tidak responsif untuk COD tatap muka di area Jatinangor.')
  if (patterns.length === 0) patterns.push(`Terdapat ${count} laporan dengan kategori ${reasons.join(', ')}.`)

  const recommended_actions: string[] = []
  if (targetType === 'product' && (hasFraud || hasProhibited || hasSpam)) {
    recommended_actions.push('Segera eksekusi Hapus Listing (Delete_Listing) agar produk tidak tampil di katalog.')
  }
  if (count >= 2 || hasFraud || reasons.includes('Akun Fiktif')) {
    recommended_actions.push('Pertimbangkan Blokir Akun Permanen (Block_User) karena pola pelanggaran berulang.')
  } else {
    recommended_actions.push('Verifikasi bukti lampiran pelapor sebelum memutuskan moderasi atau menolak laporan.')
  }

  return {
    summary_text: `Dari ${count} laporan yang dianalisis terhadap ${targetType === 'product' ? 'listing' : 'akun'} "${targetName}", ditemukan indikasi pelanggaran kategori ${reasons.join(' & ')}. Keluhan pelapor menunjukkan pola yang kuat sehingga disarankan tindakan moderasi cepat (< 1 menit) sesuai prosedur JatiLapak.`,
    patterns,
    recommended_actions,
    generated_at: new Date().toISOString(),
    model: 'gemini-2.5-flash',
  }
}

const MOCK_TRANSACTIONS: AdminTransaction[] = [
  {
    transaction_id: 'TX-20462',
    product_id: '3d0f4a8e-2222-4222-8333-944455551001',
    nama_barang: 'Buku Kalkulus Purcell Edisi 9',
    kategori: 'Buku',
    kondisi_barang: 'Used',
    nominal: 85000,
    penjual: {
      user_id: '5529734c-1111-4458-b8b3-78fd6247a001',
      nama_lengkap: 'Rafi Pratama',
      npm: '140810240012',
      fakultas: 'FMIPA',
      program_studi: 'Teknik Informatika',
      email_kampus: 'rafi24001@mail.unpad.ac.id',
    },
    pembeli: {
      user_id: '5529734c-1111-4458-b8b3-78fd6247a003',
      nama_lengkap: 'Ayu Lestari',
      npm: '170110240028',
      fakultas: 'FISIP',
      program_studi: 'Administrasi Publik',
      email_kampus: 'ayu24003@mail.unpad.ac.id',
    },
    titik_cod: 'Gerbang Lama (Gerlam) Unpad',
    catatan_cod: 'Depan pos satpam sisi timur',
    latitude: -6.9272,
    longitude: 107.7725,
    tanggal_selesai: '2026-11-26T13:15:00Z',
    rating: 4.9,
    ulasan: 'Buku masih mulus dan catatan rumus di pinggir halaman sangat membantu. COD tepat waktu.',
    status: 'Selesai',
  },
  {
    transaction_id: 'TX-45169',
    product_id: '3d0f4a8e-2222-4222-8333-944455551002',
    nama_barang: 'Kipas Angin Kos Miyako 12 Inch',
    kategori: 'Perabot',
    kondisi_barang: 'Used',
    nominal: 120000,
    penjual: {
      user_id: '5529734c-1111-4458-b8b3-78fd6247a002',
      nama_lengkap: 'Nadia Putri Maharani',
      npm: '120310240045',
      fakultas: 'FEB',
      program_studi: 'Akuntansi',
      email_kampus: 'nadia24002@mail.unpad.ac.id',
    },
    pembeli: {
      user_id: '5529734c-2222-4458-b8b3-78fd6247b101',
      nama_lengkap: 'Bima Nugraha',
      npm: '140410230088',
      fakultas: 'FMIPA',
      program_studi: 'Fisika',
      email_kampus: 'bima23088@mail.unpad.ac.id',
    },
    titik_cod: 'Perpustakaan Pusat Kandaga',
    catatan_cod: 'Lobi utama depan tangga',
    latitude: -6.9261,
    longitude: 107.7747,
    tanggal_selesai: '2026-11-26T10:40:00Z',
    rating: 4.8,
    ulasan: 'Angin kencang, semua tombol fungsi normal. Penjual ramah saat COD.',
    status: 'Selesai',
  },
  {
    transaction_id: 'TX-34304',
    product_id: '3d0f4a8e-2222-4222-8333-944455551003',
    nama_barang: 'Modul Praktikum Rekayasa Perangkat Lunak',
    kategori: 'Buku',
    kondisi_barang: 'Used',
    nominal: 45000,
    penjual: {
      user_id: '5529734c-2222-4458-b8b3-78fd6247b103',
      nama_lengkap: 'Lutfi Rahman',
      npm: '150510240053',
      fakultas: 'Pertanian',
      program_studi: 'Agroteknologi',
      email_kampus: 'lutfi24053@mail.unpad.ac.id',
    },
    pembeli: {
      user_id: '5529734c-1111-4458-b8b3-78fd6247a005',
      nama_lengkap: 'Salsa Amelia Zahra',
      npm: '210110240091',
      fakultas: 'FIKOM',
      program_studi: 'Ilmu Komunikasi',
      email_kampus: 'salsa24005@mail.unpad.ac.id',
    },
    titik_cod: 'Gedung Dekanat FMIPA',
    catatan_cod: 'Area bangku taman depan lobby',
    latitude: -6.9248,
    longitude: 107.7741,
    tanggal_selesai: '2026-11-25T15:20:00Z',
    rating: 5.0,
    ulasan: 'Kondisi lengkap tidak ada halaman robek, transaksi cepat dan aman.',
    status: 'Selesai',
  },
  {
    transaction_id: 'TX-17188',
    product_id: '3d0f4a8e-2222-4222-8333-944455551004',
    nama_barang: 'Buku Statistika Dasar Walpole',
    kategori: 'Buku',
    kondisi_barang: 'Used',
    nominal: 72000,
    penjual: {
      user_id: '5529734c-1111-4458-b8b3-78fd6247a006',
      nama_lengkap: 'Dina Wulandari',
      npm: '190110240019',
      fakultas: 'Psikologi',
      program_studi: 'Psikologi',
      email_kampus: 'dina24006@mail.unpad.ac.id',
    },
    pembeli: {
      user_id: '5529734c-1111-4458-b8b3-78fd6247a004',
      nama_lengkap: 'Farhan Rizky Maulana',
      npm: '140810230067',
      fakultas: 'FMIPA',
      program_studi: 'Statistika',
      email_kampus: 'farhan23004@mail.unpad.ac.id',
    },
    titik_cod: 'Kantin PPBS',
    catatan_cod: 'Dekat meja makan sisi utara',
    latitude: -6.9255,
    longitude: 107.7753,
    tanggal_selesai: '2026-11-25T11:10:00Z',
    rating: 4.7,
    ulasan: 'Harga bersahabat untuk mahasiswa, buku asli dan terawat.',
    status: 'Selesai',
  },
  {
    transaction_id: 'TX-58825',
    product_id: '3d0f4a8e-2222-4222-8333-944455551005',
    nama_barang: 'Charger GaN 65W Type-C Fast Charging',
    kategori: 'Elektronik',
    kondisi_barang: 'New',
    nominal: 135000,
    penjual: {
      user_id: '5529734c-1111-4458-b8b3-78fd6247a004',
      nama_lengkap: 'Farhan Rizky Maulana',
      npm: '140810230067',
      fakultas: 'FMIPA',
      program_studi: 'Statistika',
      email_kampus: 'farhan23004@mail.unpad.ac.id',
    },
    pembeli: {
      user_id: '5529734c-1111-4458-b8b3-78fd6247a005',
      nama_lengkap: 'Salsa Amelia Zahra',
      npm: '210110240091',
      fakultas: 'FIKOM',
      program_studi: 'Ilmu Komunikasi',
      email_kampus: 'salsa24005@mail.unpad.ac.id',
    },
    titik_cod: 'Asrama Padjadjaran Putri',
    catatan_cod: 'Gerbang masuk pos keamanan',
    latitude: -6.9234,
    longitude: 107.7719,
    tanggal_selesai: '2026-11-24T16:30:00Z',
    rating: 4.9,
    ulasan: 'Barang baru segel, langsung dites cas laptop saat COD dan berjalan normal.',
    status: 'Selesai',
  },
  {
    transaction_id: 'TX-44122',
    product_id: '3d0f4a8e-2222-4222-8333-944455551006',
    nama_barang: 'Modul Struktur Data & Algoritma C++',
    kategori: 'Buku',
    kondisi_barang: 'Used',
    nominal: 60000,
    penjual: {
      user_id: '5529734c-1111-4458-b8b3-78fd6247a003',
      nama_lengkap: 'Ayu Lestari',
      npm: '170110240028',
      fakultas: 'FISIP',
      program_studi: 'Administrasi Publik',
      email_kampus: 'ayu24003@mail.unpad.ac.id',
    },
    pembeli: {
      user_id: '5529734c-2222-4458-b8b3-78fd6247b105',
      nama_lengkap: 'Bagas Mahendra',
      npm: '270110230031',
      fakultas: 'FTG',
      program_studi: 'Teknik Geologi',
      email_kampus: 'bagas23031@mail.unpad.ac.id',
    },
    titik_cod: 'Kantin Batan',
    catatan_cod: 'Meja dekat pintu masuk kantin',
    latitude: -6.9281,
    longitude: 107.7736,
    tanggal_selesai: '2026-11-24T09:50:00Z',
    rating: 4.8,
    ulasan: 'Jilidan rapi, penjual responsif di chat internal JatiLapak.',
    status: 'Selesai',
  },
  {
    transaction_id: 'TX-89094',
    product_id: '3d0f4a8e-2222-4222-8333-944455551007',
    nama_barang: 'Headset Gaming HyperX Cloud Stinger',
    kategori: 'Elektronik',
    kondisi_barang: 'Used',
    nominal: 210000,
    penjual: {
      user_id: '5529734c-1111-4458-b8b3-78fd6247a005',
      nama_lengkap: 'Salsa Amelia Zahra',
      npm: '210110240091',
      fakultas: 'FIKOM',
      program_studi: 'Ilmu Komunikasi',
      email_kampus: 'salsa24005@mail.unpad.ac.id',
    },
    pembeli: {
      user_id: '5529734c-1111-4458-b8b3-78fd6247a001',
      nama_lengkap: 'Rafi Pratama',
      npm: '140810240012',
      fakultas: 'FMIPA',
      program_studi: 'Teknik Informatika',
      email_kampus: 'rafi24001@mail.unpad.ac.id',
    },
    titik_cod: 'Masjid Raya Unpad',
    catatan_cod: 'Selasar barat dekat parkiran motor',
    latitude: -6.9268,
    longitude: 107.7742,
    tanggal_selesai: '2026-11-23T14:05:00Z',
    rating: 4.6,
    ulasan: 'Suara jernih, mic lancar, earpad sedikit pemakaian wajar sesuai foto.',
    status: 'Selesai',
  },
  {
    transaction_id: 'TX-73215',
    product_id: '3d0f4a8e-2222-4222-8333-944455551008',
    nama_barang: 'Meja Lipat Belajar Kayu Minimalis',
    kategori: 'Perabot',
    kondisi_barang: 'Used',
    nominal: 55000,
    penjual: {
      user_id: '5529734c-2222-4458-b8b3-78fd6247b102',
      nama_lengkap: 'Dimas Aditya Putra',
      npm: '110110220114',
      fakultas: 'Hukum',
      program_studi: 'Ilmu Hukum',
      email_kampus: 'dimas22114@mail.unpad.ac.id',
    },
    pembeli: {
      user_id: '5529734c-1111-4458-b8b3-78fd6247a002',
      nama_lengkap: 'Nadia Putri Maharani',
      npm: '120310240045',
      fakultas: 'FEB',
      program_studi: 'Akuntansi',
      email_kampus: 'nadia24002@mail.unpad.ac.id',
    },
    titik_cod: 'Indomaret Hegarmanah',
    catatan_cod: 'Area parkir depan kasir',
    latitude: -6.9312,
    longitude: 107.7704,
    tanggal_selesai: '2026-11-22T17:20:00Z',
    rating: 4.8,
    ulasan: 'Kokoh dan ringan dibawa ke kosan. Terima kasih!',
    status: 'Selesai',
  },
  {
    transaction_id: 'TX-66104',
    product_id: '3d0f4a8e-2222-4222-8333-944455551009',
    nama_barang: 'Jas Laboratorium Putih Ukuran L',
    kategori: 'Pakaian',
    kondisi_barang: 'Used',
    nominal: 65000,
    penjual: {
      user_id: '5529734c-2222-4458-b8b3-78fd6247b105',
      nama_lengkap: 'Bagas Mahendra',
      npm: '270110230031',
      fakultas: 'FTG',
      program_studi: 'Teknik Geologi',
      email_kampus: 'bagas23031@mail.unpad.ac.id',
    },
    pembeli: {
      user_id: '5529734c-1111-4458-b8b3-78fd6247a006',
      nama_lengkap: 'Dina Wulandari',
      npm: '190110240019',
      fakultas: 'Psikologi',
      program_studi: 'Psikologi',
      email_kampus: 'dina24006@mail.unpad.ac.id',
    },
    titik_cod: 'Gedung Dekanat FMIPA',
    catatan_cod: 'Samping halte angkot kampus',
    latitude: -6.9248,
    longitude: 107.7741,
    tanggal_selesai: '2026-11-21T10:15:00Z',
    rating: 5.0,
    ulasan: 'Sudah dicuci bersih dan wangi, pas dipakai praktikum kimia dasar.',
    status: 'Selesai',
  },
  {
    transaction_id: 'TX-51908',
    product_id: '3d0f4a8e-2222-4222-8333-944455551010',
    nama_barang: 'Rice Cooker Mini Cosmos 0.6L',
    kategori: 'Perabot',
    kondisi_barang: 'Used',
    nominal: 145000,
    penjual: {
      user_id: '5529734c-1111-4458-b8b3-78fd6247a002',
      nama_lengkap: 'Nadia Putri Maharani',
      npm: '120310240045',
      fakultas: 'FEB',
      program_studi: 'Akuntansi',
      email_kampus: 'nadia24002@mail.unpad.ac.id',
    },
    pembeli: {
      user_id: '5529734c-1111-4458-b8b3-78fd6247a001',
      nama_lengkap: 'Rafi Pratama',
      npm: '140810240012',
      fakultas: 'FMIPA',
      program_studi: 'Teknik Informatika',
      email_kampus: 'rafi24001@mail.unpad.ac.id',
    },
    titik_cod: 'Gerbang Lama (Gerlam) Unpad',
    catatan_cod: 'Seberang pangkalan ojek',
    latitude: -6.9272,
    longitude: 107.7725,
    tanggal_selesai: '2026-11-20T16:45:00Z',
    rating: 4.9,
    ulasan: 'Panci anti lengket masih bagus, bonus centong nasi.',
    status: 'Selesai',
  },
]

function getMockTransactionSummary(): AdminTransactionSummary {
  const rated = MOCK_TRANSACTIONS.filter((t) => t.rating != null)
  const avg = rated.length ? rated.reduce((acc, t) => acc + (t.rating ?? 0), 0) / rated.length : 0
  return {
    total_selesai: 1248,
    estimasi_gmv: 45200000,
    transaksi_bulan_ini: 184,
    rerata_rating: Number(avg.toFixed(1)),
  }
}

function productSvg(label: string, bg: string, accent: string) {
  return (
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="280" viewBox="0 0 420 280">
        <rect width="420" height="280" fill="${bg}"/>
        <circle cx="350" cy="60" r="64" fill="${accent}" opacity="0.18"/>
        <circle cx="70" cy="230" r="52" fill="${accent}" opacity="0.14"/>
        <rect x="32" y="102" width="356" height="76" rx="14" fill="#ffffff" fill-opacity="0.9"/>
        <text x="210" y="136" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="700" fill="#111111">${label}</text>
        <text x="210" y="159" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#6b6b6b">Foto Lapak Mahasiswa Unpad · JatiLapak</text>
      </svg>`,
    )
  )
}

const MOCK_LISTINGS: AdminListing[] = [
  {
    product_id: 'p2',
    display_code: '#20462',
    judul_produk: 'Kalkulator Casio FX-991EX ClassWiz',
    deskripsi_produk:
      'Kalkulator ilmiah original Casio FX-991EX, kondisi mulus pemakaian 2 semester kuliah Kalkulus dan Statistika. Tombol empuk, layar jernih, lengkap dengan cover pelindung.',
    kategori: 'Elektronik',
    harga: 185000,
    kondisi_barang: 'Used',
    status_stok: 'Available',
    tanggal_unggah: '2026-11-26T14:22:00Z',
    updated_at: '2026-11-26T16:10:00Z',
    deleted_at: null,
    seller: { ...USERS['u-rafi'], username: 'rafipratama' },
    fotos: [
      { foto_id: 'lp-f1', url: productSvg('Casio FX-991EX — Tampak Depan', '#f3f4f6', '#C1082E'), urutan: 1, is_primary: true },
      { foto_id: 'lp-f2', url: productSvg('Casio FX-991EX — Cover', '#eef6f5', '#0d9488'), urutan: 2, is_primary: false },
      { foto_id: 'lp-f3', url: productSvg('Layar & Tombol Detail', '#fef2f2', '#C1082E'), urutan: 3, is_primary: false },
    ],
  },
  {
    product_id: 'p9',
    display_code: '#45169',
    judul_produk: 'Buku Kalkulus Purcell Edisi 9',
    deskripsi_produk:
      'Buku teks Kalkulus Jilid 1 Edisi 9 cetakan asli. Tidak ada halaman sobek, hanya sedikit stabilo di bab turunan. Cocok untuk mahasiswa tingkat 1 FMIPA & FTIP.',
    kategori: 'Buku',
    harga: 185000,
    kondisi_barang: 'Used',
    status_stok: 'Available',
    tanggal_unggah: '2026-11-26T11:10:00Z',
    updated_at: '2026-11-26T12:00:00Z',
    deleted_at: null,
    seller: { ...USERS['u-nadia'], username: 'nadiaputri' },
    fotos: [
      { foto_id: 'lp-f4', url: productSvg('Kalkulus Purcell Ed. 9', '#fef3c7', '#b45309'), urutan: 1, is_primary: true },
      { foto_id: 'lp-f5', url: productSvg('Kondisi Halaman Dalam', '#f3f4f6', '#111111'), urutan: 2, is_primary: false },
    ],
  },
  {
    product_id: 'p6',
    display_code: '#34304',
    judul_produk: 'Rice Cooker Mini Cosmos 0.6L',
    deskripsi_produk:
      'Rice cooker kos hemat listrik (300W), muat untuk 2–3 porsi nasi. Alasan jual karena mau pindah kos akhir semester. Bonus centong dan gelas takar.',
    kategori: 'Elektronik',
    harga: 300000,
    kondisi_barang: 'Used',
    status_stok: 'Sold',
    tanggal_unggah: '2026-11-25T14:35:00Z',
    updated_at: '2026-11-26T09:15:00Z',
    deleted_at: null,
    seller: { ...USERS['u-ayu'], username: 'ayulestari' },
    fotos: [
      { foto_id: 'lp-f6', url: productSvg('Rice Cooker Cosmos 0.6L', '#eef6f5', '#0d9488'), urutan: 1, is_primary: true },
      { foto_id: 'lp-f7', url: productSvg('Inner Pot Anti Lengket', '#f3f4f6', '#0d9488'), urutan: 2, is_primary: false },
    ],
  },
  {
    product_id: 'p10',
    display_code: '#17188',
    judul_produk: 'Kalkulus Dasar Teknik + Catatan',
    deskripsi_produk:
      'Buku referensi Kalkulus Dasar lengkap dengan rangkuman soal UTS/UAS tahun lalu. Bisa COD di Perpuspus Kandaga atau Gerlam Unpad.',
    kategori: 'Buku',
    harga: 92000,
    kondisi_barang: 'Used',
    status_stok: 'Available',
    tanggal_unggah: '2026-11-24T11:20:00Z',
    updated_at: '2026-11-25T08:40:00Z',
    deleted_at: null,
    seller: { ...USERS['u-farhan'], username: 'farhanrizky' },
    fotos: [
      { foto_id: 'lp-f8', url: productSvg('Kalkulus Dasar Teknik', '#eff6ff', '#1d4ed8'), urutan: 1, is_primary: true },
    ],
  },
  {
    product_id: 'p1',
    display_code: '#58825',
    judul_produk: 'Handbag Kulit Sintetis Kuliah',
    deskripsi_produk:
      'Tas selempang/handbag preloved baru 1 minggu dipakai, warna coklat elegan, muat tablet 11 inch dan buku catatan A5. Tanpa goresan.',
    kategori: 'Pakaian',
    harga: 50000,
    kondisi_barang: 'Used',
    status_stok: 'Sold',
    tanggal_unggah: '2026-11-23T09:05:00Z',
    updated_at: '2026-11-24T17:30:00Z',
    deleted_at: null,
    seller: { ...USERS['u-salsa'], username: 'salsaamelia' },
    fotos: [
      { foto_id: 'lp-f9', url: productSvg('Handbag Coklat — Depan', '#fef2f2', '#C1082E'), urutan: 1, is_primary: true },
      { foto_id: 'lp-f10', url: productSvg('Kompartemen Dalam', '#f5f5f4', '#78716c'), urutan: 2, is_primary: false },
    ],
  },
  {
    product_id: 'p11',
    display_code: '#44122',
    judul_produk: 'Paket Buku Kalkulus Jilid 1 & 2',
    deskripsi_produk:
      'Paket hemat 2 jilid buku Kalkulus untuk TPB/semester 1–2. Sampul plastik rapi, tidak ada coretan pulpen.',
    kategori: 'Buku',
    harga: 240000,
    kondisi_barang: 'Used',
    status_stok: 'Available',
    tanggal_unggah: '2026-11-22T16:45:00Z',
    updated_at: '2026-11-23T10:00:00Z',
    deleted_at: null,
    seller: { ...USERS['u-dina'], username: 'dinawulandari' },
    fotos: [
      { foto_id: 'lp-f11', url: productSvg('Paket Buku Kalkulus 1 & 2', '#f0fdf4', '#15803d'), urutan: 1, is_primary: true },
    ],
  },
  {
    product_id: 'p8',
    display_code: '#89094',
    judul_produk: 'Set Hanger Baju Kos Isi 12 Pcs',
    deskripsi_produk:
      'Hanger baju plastik tebal warna netral isi 12 pcs kondisi baru belum pernah dipakai (salah beli ukuran untuk lemari kos).',
    kategori: 'Perabot',
    harga: 10000,
    kondisi_barang: 'New',
    status_stok: 'Available',
    tanggal_unggah: '2026-11-21T13:15:00Z',
    updated_at: '2026-11-21T15:00:00Z',
    deleted_at: null,
    seller: { ...USERS['u-bagas'], username: 'bagasmahendra' },
    fotos: [
      { foto_id: 'lp-f12', url: productSvg('Hanger Baju Kos (12 Pcs)', '#f3f4f6', '#374151'), urutan: 1, is_primary: true },
    ],
  },
  {
    product_id: 'p12',
    display_code: '#85252',
    judul_produk: 'Modul Kalkulus Integral & Latihan',
    deskripsi_produk:
      'Modul praktikum dan kumpulan soal pembahasan Kalkulus Integral. Sudah terjual lewat COD di Kantin PPBS.',
    kategori: 'Buku',
    harga: 48000,
    kondisi_barang: 'Used',
    status_stok: 'Sold',
    tanggal_unggah: '2026-11-20T10:30:00Z',
    updated_at: '2026-11-21T11:20:00Z',
    deleted_at: null,
    seller: { ...USERS['u-bima'], username: 'bimanugraha' },
    fotos: [
      { foto_id: 'lp-f13', url: productSvg('Modul Kalkulus Integral', '#fef3c7', '#d97706'), urutan: 1, is_primary: true },
    ],
  },
  {
    product_id: 'p13',
    display_code: '#71920',
    judul_produk: 'Kalkulus untuk Sains (Baru Segel)',
    deskripsi_produk:
      'Buku baru masih bersegel plastik penerbit, tidak jadi dipakai karena sudah dapat pinjaman dari kakak tingkat.',
    kategori: 'Buku',
    harga: 125000,
    kondisi_barang: 'New',
    status_stok: 'Available',
    tanggal_unggah: '2026-11-19T15:00:00Z',
    updated_at: '2026-11-19T18:20:00Z',
    deleted_at: null,
    seller: { ...USERS['u-dimas'], username: 'dimasaditya' },
    fotos: [
      { foto_id: 'lp-f14', url: productSvg('Kalkulus untuk Sains', '#eef6f5', '#0f766e'), urutan: 1, is_primary: true },
    ],
  },
  {
    product_id: 'p14',
    display_code: '#60318',
    judul_produk: 'Ringkasan Rumus Kalkulus & Aljabar',
    deskripsi_produk:
      'Buku saku ringkasan rumus lengkap untuk persiapan kuis dan ujian. Ukuran praktis mudah masuk saku jas almamater.',
    kategori: 'Buku',
    harga: 35000,
    kondisi_barang: 'Used',
    status_stok: 'Available',
    tanggal_unggah: '2026-11-18T08:40:00Z',
    updated_at: '2026-11-18T12:15:00Z',
    deleted_at: null,
    seller: { ...USERS['u-lutfi'], username: 'lutfirahman' },
    fotos: [
      { foto_id: 'lp-f15', url: productSvg('Ringkasan Rumus Kalkulus', '#fdecef', '#C1082E'), urutan: 1, is_primary: true },
    ],
  },
]

let usersState: AdminUser[] = [
  {
    user_id: USERS['u-rafi'].user_id,
    display_code: 'MHS-20462',
    nama_lengkap: 'Rafi Pratama',
    username: 'rafipratama',
    npm: '140810240012',
    fakultas: 'FMIPA',
    fakultas_lengkap: 'Fakultas Matematika dan Ilmu Pengetahuan Alam (FMIPA)',
    program_studi: 'Teknik Informatika',
    angkatan: '2024',
    email_kampus: 'rafi24001@mail.unpad.ac.id',
    role: 'user',
    status_verifikasi: 'verified',
    tanggal_registrasi: '2026-10-12T09:22:00Z',
  },
  {
    user_id: USERS['u-nadia'].user_id,
    display_code: 'MHS-45169',
    nama_lengkap: 'Nadia Putri Maharani',
    username: 'nadiaputri',
    npm: '120310240045',
    fakultas: 'FEB',
    fakultas_lengkap: 'Fakultas Ekonomi dan Bisnis (FEB)',
    program_studi: 'Akuntansi',
    angkatan: '2024',
    email_kampus: 'nadia24002@mail.unpad.ac.id',
    role: 'user',
    status_verifikasi: 'verified',
    tanggal_registrasi: '2026-10-14T11:10:00Z',
  },
  {
    user_id: USERS['u-ayu'].user_id,
    display_code: 'MHS-34304',
    nama_lengkap: 'Ayu Lestari',
    username: 'ayulestari',
    npm: '170110240028',
    fakultas: 'FISIP',
    fakultas_lengkap: 'Fakultas Ilmu Sosial dan Ilmu Politik (FISIP)',
    program_studi: 'Administrasi Publik',
    angkatan: '2024',
    email_kampus: 'ayu24003@mail.unpad.ac.id',
    role: 'user',
    status_verifikasi: 'verified',
    tanggal_registrasi: '2026-10-18T14:35:00Z',
  },
  {
    user_id: USERS['u-farhan'].user_id,
    display_code: 'MHS-17188',
    nama_lengkap: 'Farhan Rizky Maulana',
    username: 'farhanrizky',
    npm: '140810230067',
    fakultas: 'FMIPA',
    fakultas_lengkap: 'Fakultas Matematika dan Ilmu Pengetahuan Alam (FMIPA)',
    program_studi: 'Statistika',
    angkatan: '2023',
    email_kampus: 'farhan23004@mail.unpad.ac.id',
    role: 'user',
    status_verifikasi: 'verified',
    tanggal_registrasi: '2026-10-20T08:20:00Z',
  },
  {
    user_id: USERS['u-salsa'].user_id,
    display_code: 'MHS-58825',
    nama_lengkap: 'Salsa Amelia Zahra',
    username: 'salsaamelia',
    npm: '210110240091',
    fakultas: 'FIKOM',
    fakultas_lengkap: 'Fakultas Ilmu Komunikasi (FIKOM)',
    program_studi: 'Ilmu Komunikasi',
    angkatan: '2024',
    email_kampus: 'salsa24005@mail.unpad.ac.id',
    role: 'user',
    status_verifikasi: 'verified',
    tanggal_registrasi: '2026-10-25T16:05:00Z',
  },
  {
    user_id: USERS['u-dina'].user_id,
    display_code: 'MHS-44122',
    nama_lengkap: 'Dina Wulandari',
    username: 'dinawulandari',
    npm: '190110240019',
    fakultas: 'Psikologi',
    fakultas_lengkap: 'Fakultas Psikologi',
    program_studi: 'Psikologi',
    angkatan: '2024',
    email_kampus: 'dina24006@mail.unpad.ac.id',
    role: 'user',
    status_verifikasi: 'pending_otp',
    tanggal_registrasi: '2026-11-24T10:45:00Z',
  },
  {
    user_id: USERS['u-bima'].user_id,
    display_code: 'MHS-89094',
    nama_lengkap: 'Bima Nugraha',
    username: 'bimanugraha',
    npm: '140410230088',
    fakultas: 'FMIPA',
    fakultas_lengkap: 'Fakultas Matematika dan Ilmu Pengetahuan Alam (FMIPA)',
    program_studi: 'Fisika',
    angkatan: '2023',
    email_kampus: 'bima23088@mail.unpad.ac.id',
    role: 'user',
    status_verifikasi: 'verified',
    tanggal_registrasi: '2026-11-02T13:15:00Z',
  },
  {
    user_id: USERS['u-dimas'].user_id,
    display_code: 'MHS-85252',
    nama_lengkap: 'Dimas Aditya Putra',
    username: 'dimasaditya',
    npm: '110110220114',
    fakultas: 'Hukum',
    fakultas_lengkap: 'Fakultas Hukum (FH)',
    program_studi: 'Ilmu Hukum',
    angkatan: '2022',
    email_kampus: 'dimas22114@mail.unpad.ac.id',
    role: 'user',
    status_verifikasi: 'pending_otp',
    tanggal_registrasi: '2026-11-25T15:30:00Z',
  },
  {
    user_id: USERS['u-kevin'].user_id,
    display_code: 'MHS-61029',
    nama_lengkap: 'Kevin Pratama',
    username: 'kevinpratama',
    npm: '120210240072',
    fakultas: 'FEB',
    fakultas_lengkap: 'Fakultas Ekonomi dan Bisnis (FEB)',
    program_studi: 'Manajemen',
    angkatan: '2024',
    email_kampus: 'kevin24072@mail.unpad.ac.id',
    role: 'user',
    status_verifikasi: 'blocked',
    tanggal_registrasi: '2026-11-05T11:40:00Z',
  },
  {
    user_id: USERS['u-bagas'].user_id,
    display_code: 'MHS-70311',
    nama_lengkap: 'Bagas Mahendra',
    username: 'bagasmahendra',
    npm: '270110230031',
    fakultas: 'FTG',
    fakultas_lengkap: 'Fakultas Teknik Geologi (FTG)',
    program_studi: 'Teknik Geologi',
    angkatan: '2023',
    email_kampus: 'bagas23031@mail.unpad.ac.id',
    role: 'user',
    status_verifikasi: 'verified',
    tanggal_registrasi: '2026-11-10T09:00:00Z',
  },
  {
    user_id: 'admin-mock-1',
    display_code: 'ADM-00001',
    nama_lengkap: 'Fardan Fadhilah Andicha Putra',
    username: 'fardan24',
    npm: '140810240084',
    fakultas: 'FMIPA',
    fakultas_lengkap: 'Fakultas Matematika dan Ilmu Pengetahuan Alam (FMIPA)',
    program_studi: 'Teknik Informatika',
    angkatan: '2024',
    email_kampus: 'admin@mail.unpad.ac.id',
    role: 'admin',
    status_verifikasi: 'verified',
    tanggal_registrasi: '2026-09-13T08:00:00Z',
  },
]

let settingsState: AdminSettingsData = {
  moderation: {
    auto_spam_filter: true,
    new_account_listing_limit: true,
    email_notifications: false,
    max_reports_before_flag: 3,
    ai_hourly_limit: 10,
  },
  staff: [
    {
      id: 'stf-1',
      nama: 'Fardan Fadhilah Andicha Putra',
      email: 'fardan24@mail.unpad.ac.id',
      npm: '140810240084',
      peran: 'Super Admin',
      status: 'Aktif',
      ditambahkan: '2026-09-13T08:00:00Z',
    },
    {
      id: 'stf-2',
      nama: 'Inaaya Azeen Nadira',
      email: 'inaaya24@mail.unpad.ac.id',
      npm: '140810240024',
      peran: 'Moderator',
      status: 'Aktif',
      ditambahkan: '2026-09-15T10:30:00Z',
    },
    {
      id: 'stf-3',
      nama: 'Muhammad Farras Atha',
      email: 'farras24@mail.unpad.ac.id',
      npm: '140810240033',
      peran: 'Moderator',
      status: 'Aktif',
      ditambahkan: '2026-09-15T10:45:00Z',
    },
    {
      id: 'stf-4',
      nama: 'Alfon Darren Witanto',
      email: 'alfon24@mail.unpad.ac.id',
      npm: '140810240052',
      peran: 'Moderator',
      status: 'Nonaktif',
      ditambahkan: '2026-09-18T14:00:00Z',
    },
  ],
  categories: [
    { nama: 'Buku', deskripsi: 'Buku teks kuliah, modul praktikum, dan diktat semester', aktif: true, jumlah_lapak: 48 },
    { nama: 'Elektronik', deskripsi: 'Kalkulator ilmiah, charger, headset, dan aksesoris laptop', aktif: true, jumlah_lapak: 31 },
    { nama: 'Perabot', deskripsi: 'Kipas angin, meja lipat, rak buku, dan perlengkapan kos', aktif: true, jumlah_lapak: 27 },
    { nama: 'Pakaian', deskripsi: 'Jas lab, jaket himpunan, pakaian preloved, dan tas kuliah', aktif: true, jumlah_lapak: 19 },
    { nama: 'Makanan', deskripsi: 'Kuliner buatan mahasiswa, snack pre-order, dan minuman', aktif: true, jumlah_lapak: 11 },
    { nama: 'Jasa', deskripsi: 'Jasa desain, cetak/print, les privat, dan servis ringan', aktif: true, jumlah_lapak: 6 },
  ],
}

const CATEGORY_NAME_RE = /^[A-Za-z][A-Za-z0-9 /&-]{1,19}$/

export function getMockActiveCategories(): { nama: string; deskripsi: string }[] {
  return settingsState.categories
    .filter((c) => c.aktif)
    .map(({ nama, deskripsi }) => ({ nama, deskripsi }))
}

export function mockAdminRoute(method: string, path: string, raw: unknown): MockAdminResult | null {
  if (!path.startsWith('/admin/')) return null

  // GET /admin/overview
  if (method === 'GET' && path === '/admin/overview') {
    return {
      status: 200,
      message: 'Ringkasan dashboard admin berhasil dimuat',
      data: getMockAdminOverview(reportsState),
    }
  }

  // GET /admin/users
  if (method === 'GET' && path.startsWith('/admin/users')) {
    const qs = path.includes('?') ? path.slice(path.indexOf('?') + 1) : ''
    const params = new URLSearchParams(qs)
    const page = Math.max(1, Number(params.get('page')) || 1)
    const limit = Math.min(100, Math.max(1, Number(params.get('limit')) || 20))
    const sorted = [...usersState].sort((a, b) => +new Date(b.tanggal_registrasi) - +new Date(a.tanggal_registrasi))
    const total = sorted.length
    const total_page = Math.max(1, Math.ceil(total / limit))
    const slice = sorted.slice((page - 1) * limit, page * limit)
    return {
      status: 200,
      message: 'Daftar pengguna berhasil dimuat',
      data: { items: slice, meta: { page, limit, total, total_page } },
    }
  }

  // PUT /admin/users/:user_id/status
  const userStatusMatch = path.match(/^\/admin\/users\/([^/?]+)\/status$/)
  if (method === 'PUT' && userStatusMatch) {
    const userId = decodeURIComponent(userStatusMatch[1])
    const body = (raw ?? {}) as { status_verifikasi?: UserVerificationStatus }
    const idx = usersState.findIndex((u) => u.user_id === userId)
    if (idx < 0) return { status: 404, message: 'Pengguna tidak ditemukan', code: 'NOT_FOUND' }
    if (!body.status_verifikasi || !['verified', 'pending_otp', 'blocked'].includes(body.status_verifikasi)) {
      return { status: 400, message: 'Status verifikasi tidak valid', code: 'VALIDATION_ERROR' }
    }
    const updated: AdminUser = { ...usersState[idx], status_verifikasi: body.status_verifikasi }
    usersState = usersState.map((u, i) => (i === idx ? updated : u))
    return { status: 200, message: 'Status pengguna berhasil diperbarui', data: updated }
  }

  // GET /admin/settings
  if (method === 'GET' && path === '/admin/settings') {
    return { status: 200, message: 'Pengaturan admin dimuat', data: settingsState }
  }

  // PUT /admin/settings/moderation
  if (method === 'PUT' && path === '/admin/settings/moderation') {
    const patch = (raw ?? {}) as Partial<AdminModerationSettings>
    settingsState = {
      ...settingsState,
      moderation: { ...settingsState.moderation, ...patch },
    }
    return { status: 200, message: 'Pengaturan moderasi disimpan', data: settingsState.moderation }
  }

  // POST /admin/settings/staff
  if (method === 'POST' && path === '/admin/settings/staff') {
    const body = (raw ?? {}) as {
      nama?: string
      email?: string
      npm?: string
      peran?: 'Super Admin' | 'Moderator'
      password?: string
    }
    const email = String(body.email ?? '').trim().toLowerCase()
    if (!body.nama?.trim() || !email.endsWith('@mail.unpad.ac.id') || !/^\d{12}$/.test(String(body.npm ?? ''))) {
      return {
        status: 400,
        message: 'Nama, NPM 12 digit, dan email @mail.unpad.ac.id wajib valid',
        code: 'VALIDATION_ERROR',
      }
    }
    const customPassword = typeof body.password === 'string' ? body.password : ''
    if (customPassword && (customPassword.length < 8 || customPassword.length > 72)) {
      return {
        status: 400,
        message: 'Kata sandi harus terdiri dari 8–72 karakter',
        code: 'VALIDATION_ERROR',
      }
    }
    if (settingsState.staff.some((s) => s.email === email)) {
      return { status: 409, message: 'Email admin sudah terdaftar', code: 'EMAIL_TAKEN' }
    }
    const member: AdminStaffMember = {
      id: `stf-${Date.now()}`,
      nama: body.nama.trim(),
      email,
      npm: String(body.npm),
      peran: body.peran === 'Super Admin' ? 'Super Admin' : 'Moderator',
      status: 'Aktif',
      ditambahkan: new Date().toISOString(),
    }
    settingsState = { ...settingsState, staff: [member, ...settingsState.staff] }
    const responseData: AdminStaffData = customPassword
      ? member
      : {
          ...member,
          password_sementara: `JatiAdm-${Math.random().toString(36).slice(2, 6).toUpperCase()}${Math.floor(100 + Math.random() * 900)}`,
        }
    return { status: 201, message: 'Admin baru berhasil ditambahkan', data: responseData }
  }

  // PUT /admin/settings/staff/:id/toggle
  const staffToggle = path.match(/^\/admin\/settings\/staff\/([^/?]+)\/toggle$/)
  if (method === 'PUT' && staffToggle) {
    const staffId = decodeURIComponent(staffToggle[1])
    const idx = settingsState.staff.findIndex((s) => s.id === staffId)
    if (idx < 0) return { status: 404, message: 'Staf admin tidak ditemukan', code: 'NOT_FOUND' }
    const next: AdminStaffMember = {
      ...settingsState.staff[idx],
      status: settingsState.staff[idx].status === 'Aktif' ? 'Nonaktif' : 'Aktif',
    }
    settingsState = {
      ...settingsState,
      staff: settingsState.staff.map((s, i) => (i === idx ? next : s)),
    }
    return { status: 200, message: 'Status akses admin diperbarui', data: next }
  }

  // POST /admin/settings/categories
  if (method === 'POST' && path === '/admin/settings/categories') {
    const body = (raw ?? {}) as { nama?: string; deskripsi?: string }
    const nama = String(body.nama ?? '').trim()
    const deskripsi = String(body.deskripsi ?? '').trim()
    if (!CATEGORY_NAME_RE.test(nama)) {
      return {
        status: 400,
        message: 'Nama kategori harus 2–20 karakter, diawali huruf, dan hanya boleh huruf, angka, spasi, /, &, atau -',
        code: 'VALIDATION_ERROR',
      }
    }
    if (deskripsi.length > 200) {
      return {
        status: 400,
        message: 'Deskripsi kategori maksimal 200 karakter',
        code: 'VALIDATION_ERROR',
      }
    }
    if (settingsState.categories.some((c) => c.nama.toLowerCase() === nama.toLowerCase())) {
      return { status: 409, message: 'Nama kategori sudah ada', code: 'CATEGORY_EXISTS' }
    }
    const created: AdminCategorySetting = {
      nama,
      deskripsi,
      aktif: true,
      jumlah_lapak: 0,
    }
    settingsState = {
      ...settingsState,
      categories: [...settingsState.categories, created],
    }
    return { status: 201, message: 'Kategori berhasil ditambahkan', data: created }
  }

  // PUT /admin/settings/categories/:nama/toggle
  const catToggle = path.match(/^\/admin\/settings\/categories\/([^/?]+)\/toggle$/)
  if (method === 'PUT' && catToggle) {
    const nama = decodeURIComponent(catToggle[1])
    const idx = settingsState.categories.findIndex((c) => c.nama === nama)
    if (idx < 0) return { status: 404, message: 'Kategori tidak ditemukan', code: 'NOT_FOUND' }
    const next: AdminCategorySetting = { ...settingsState.categories[idx], aktif: !settingsState.categories[idx].aktif }
    settingsState = {
      ...settingsState,
      categories: settingsState.categories.map((c, i) => (i === idx ? next : c)),
    }
    return { status: 200, message: 'Status kategori diperbarui', data: next }
  }

  // PUT /admin/settings/categories/:nama
  const catRename = path.match(/^\/admin\/settings\/categories\/([^/?]+)$/)
  if (method === 'PUT' && catRename) {
    const oldName = decodeURIComponent(catRename[1])
    const idx = settingsState.categories.findIndex((c) => c.nama === oldName)
    if (idx < 0) return { status: 404, message: 'Kategori tidak ditemukan', code: 'NOT_FOUND' }

    const body = (raw ?? {}) as { nama?: string; deskripsi?: string }
    const current = settingsState.categories[idx]
    const nextName = body.nama !== undefined ? String(body.nama).trim() : current.nama
    const nextDesc = body.deskripsi !== undefined ? String(body.deskripsi).trim() : current.deskripsi

    if (nextName === current.nama && nextDesc === current.deskripsi) {
      return {
        status: 400,
        message: 'Minimal nama atau deskripsi kategori harus diubah',
        code: 'VALIDATION_ERROR',
      }
    }
    if (!CATEGORY_NAME_RE.test(nextName)) {
      return {
        status: 400,
        message: 'Nama kategori harus 2–20 karakter, diawali huruf, dan hanya boleh huruf, angka, spasi, /, &, atau -',
        code: 'VALIDATION_ERROR',
      }
    }
    if (nextDesc.length > 200) {
      return {
        status: 400,
        message: 'Deskripsi kategori maksimal 200 karakter',
        code: 'VALIDATION_ERROR',
      }
    }
    if (settingsState.categories.some((c, i) => i !== idx && c.nama.toLowerCase() === nextName.toLowerCase())) {
      return { status: 409, message: 'Nama kategori sudah ada', code: 'CATEGORY_EXISTS' }
    }

    const updated: AdminCategorySetting = {
      ...current,
      nama: nextName,
      deskripsi: nextDesc,
    }
    settingsState = {
      ...settingsState,
      categories: settingsState.categories.map((c, i) => (i === idx ? updated : c)),
    }

    if (nextName !== oldName) {
      for (const item of MOCK_LISTINGS) {
        if (item.kategori === oldName) item.kategori = nextName
      }
      for (const tx of MOCK_TRANSACTIONS) {
        if (tx.kategori === oldName) tx.kategori = nextName
      }
    }

    return { status: 200, message: 'Kategori berhasil diperbarui', data: updated }
  }

  // GET /admin/listings
  if (method === 'GET' && path.startsWith('/admin/listings')) {
    const qs = path.includes('?') ? path.slice(path.indexOf('?') + 1) : ''
    const params = new URLSearchParams(qs)
    const page = Math.max(1, Number(params.get('page')) || 1)
    const limit = Math.min(100, Math.max(1, Number(params.get('limit')) || 20))
    const sorted = [...MOCK_LISTINGS].sort((a, b) => +new Date(b.tanggal_unggah) - +new Date(a.tanggal_unggah))
    const total = sorted.length
    const total_page = Math.max(1, Math.ceil(total / limit))
    const slice = sorted.slice((page - 1) * limit, page * limit)

    return {
      status: 200,
      message: 'Daftar lapak berhasil dimuat',
      data: {
        items: slice,
        meta: { page, limit, total, total_page },
      },
    }
  }

  // GET /admin/transactions
  if (method === 'GET' && path.startsWith('/admin/transactions')) {
    const qs = path.includes('?') ? path.slice(path.indexOf('?') + 1) : ''
    const params = new URLSearchParams(qs)
    const page = Math.max(1, Number(params.get('page')) || 1)
    const limit = Math.min(100, Math.max(1, Number(params.get('limit')) || 20))
    const sorted = [...MOCK_TRANSACTIONS].sort((a, b) => +new Date(b.tanggal_selesai) - +new Date(a.tanggal_selesai))
    const total = sorted.length
    const total_page = Math.max(1, Math.ceil(total / limit))
    const slice = sorted.slice((page - 1) * limit, page * limit)

    return {
      status: 200,
      message: 'Riwayat transaksi berhasil dimuat',
      data: {
        summary: getMockTransactionSummary(),
        items: slice,
        meta: { page, limit, total, total_page },
      },
    }
  }

  // GET /admin/reports
  if (method === 'GET' && path.startsWith('/admin/reports')) {
    const qs = path.includes('?') ? path.slice(path.indexOf('?') + 1) : ''
    const params = new URLSearchParams(qs)
    const status = params.get('status') as ReportStatus | null
    const page = Math.max(1, Number(params.get('page')) || 1)
    const limit = Math.min(100, Math.max(1, Number(params.get('limit')) || 20))

    let items = [...reportsState].sort((a, b) => +new Date(b.tanggal_laporan) - +new Date(a.tanggal_laporan))
    if (status) items = items.filter((r) => r.status_laporan === status)

    const total = items.length
    const total_page = Math.max(1, Math.ceil(total / limit))
    const slice = items.slice((page - 1) * limit, page * limit)

    return {
      status: 200,
      message: 'Daftar laporan berhasil dimuat',
      data: {
        items: slice,
        meta: { page, limit, total, total_page },
      },
    }
  }

  // POST /admin/reports/ai-summary
  if (method === 'POST' && path === '/admin/reports/ai-summary') {
    const body = (raw ?? {}) as { target_type?: ReportTargetType; target_id?: string; limit?: number }
    if (!body.target_type || !body.target_id) {
      return { status: 400, message: 'target_type dan target_id wajib diisi', code: 'VALIDATION_ERROR' }
    }
    return {
      status: 200,
      message: 'Ringkasan AI berhasil dihasilkan',
      data: buildAiSummary(body.target_type, body.target_id, body.limit),
    }
  }

  // POST /admin/reports/:report_id/actions
  const actionMatch = path.match(/^\/admin\/reports\/([^/?]+)\/actions$/)
  if (method === 'POST' && actionMatch) {
    const reportId = decodeURIComponent(actionMatch[1])
    const body = (raw ?? {}) as { action?: ModerationAction }
    const idx = reportsState.findIndex((r) => r.report_id === reportId)
    if (idx < 0) return { status: 404, message: 'Laporan tidak ditemukan', code: 'NOT_FOUND' }

    if (body.action !== 'Delete_Listing' && body.action !== 'Block_User' && body.action !== 'Reject_Report') {
      return { status: 400, message: 'Aksi moderasi tidak valid', code: 'VALIDATION_ERROR' }
    }

    const prev = reportsState[idx]
    if (prev.status_laporan === 'Resolved' || prev.status_laporan === 'Rejected') {
      return { status: 409, message: 'Laporan ini sudah ditindaklanjuti sebelumnya', code: 'CONFLICT' }
    }
    if (body.action === 'Delete_Listing' && prev.target_type !== 'product') {
      return {
        status: 400,
        message: 'Aksi Hapus Listing hanya berlaku untuk laporan bertipe produk',
        code: 'VALIDATION_ERROR',
      }
    }

    const now = new Date().toISOString()
    const updated: AdminReport = {
      ...prev,
      status_laporan: body.action === 'Reject_Report' ? 'Rejected' : 'Resolved',
      resolved_by: 'admin-mock-1',
      action_taken: body.action,
      executed_at: now,
      reported_user:
        body.action === 'Block_User' && prev.reported_user
          ? { ...prev.reported_user, status_verifikasi: 'blocked' }
          : prev.reported_user,
      reported_product:
        body.action === 'Delete_Listing' && prev.reported_product
          ? { ...prev.reported_product, deleted_at: now }
          : prev.reported_product,
    }
    reportsState = reportsState.map((r, i) => (i === idx ? updated : r))

    return {
      status: 200,
      message:
        body.action === 'Delete_Listing'
          ? 'Listing berhasil dihapus dan laporan diselesaikan'
          : body.action === 'Reject_Report'
            ? 'Laporan ditolak tanpa mengubah konten'
            : 'Akun pengguna berhasil diblokir permanen',
      data: updated,
    }
  }

  return null
}

/**
 * Helper lokal untuk skenario Tolak Laporan (UC-010 Alur Alternatif 3a) saat mode mock.
 */
export function rejectMockReport(reportId: string): AdminReport | null {
  const idx = reportsState.findIndex((r) => r.report_id === reportId)
  if (idx < 0) return null
  const updated: AdminReport = {
    ...reportsState[idx],
    status_laporan: 'Rejected',
    resolved_by: 'admin-mock-1',
    action_taken: 'Reject_Report',
    executed_at: new Date().toISOString(),
  }
  reportsState = reportsState.map((r, i) => (i === idx ? updated : r))
  return updated
}
