import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { NotificationProvider } from './contexts/NotificationContext'
import SplashPage from './pages/SplashPage'
import RegisterPage from './pages/RegisterPage'
import VerifyOtpPage from './pages/VerifyOtpPage'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import RequireAuth from './components/RequireAuth'
import AppShellLayout from './components/AppShellLayout'
import CatalogPage from './pages/CatalogPage'
import MessagesPage from './pages/MessagesPage'
import ProfilePage from './pages/ProfilePage'
import RequireAdmin from './components/RequireAdmin'

// Halaman sekunder & modul berat (Leaflet, Recharts) di-lazy load agar bundle awal mahasiswa ringan.
const SearchPage = lazy(() => import('./pages/SearchPage'))
const SearchResultsPage = lazy(() => import('./pages/SearchResultsPage'))
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'))
const ChatRoomPage = lazy(() => import('./pages/ChatRoomPage'))
const ProfileEditPage = lazy(() => import('./pages/ProfileEditPage'))
const MyListingsPage = lazy(() => import('./pages/MyListingsPage'))
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'))
const ReviewsPage = lazy(() => import('./pages/ReviewsPage'))
const HelpPage = lazy(() => import('./pages/HelpPage'))

const AdminOverviewPage = lazy(() => import('./pages/admin/AdminOverviewPage'))
const AdminReportsPage = lazy(() => import('./pages/admin/AdminReportsPage'))
const AdminTransactionsPage = lazy(() => import('./pages/admin/AdminTransactionsPage'))
const AdminListingsPage = lazy(() => import('./pages/admin/AdminListingsPage'))
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'))
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'))

function PageFallback() {
  return (
    <div className="app-shell" style={{ padding: 24 }}>
      <div className="skeleton" style={{ height: 180, marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 120 }} />
    </div>
  )
}

export default function App() {
  return (
    <NotificationProvider>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<SplashPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-otp" element={<VerifyOtpPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route element={<RequireAuth><AppShellLayout /></RequireAuth>}>
            <Route path="/home" element={<HomePage />} />
            <Route path="/katalog" element={<CatalogPage />} />
            <Route path="/pesan" element={<MessagesPage />} />
            <Route path="/profil" element={<ProfilePage />} />
          </Route>

          <Route path="/search" element={<RequireAuth><SearchPage /></RequireAuth>} />
          <Route path="/search/results" element={<RequireAuth><SearchResultsPage /></RequireAuth>} />
          <Route path="/produk/:id" element={<RequireAuth><ProductDetailPage /></RequireAuth>} />
          <Route path="/chat/:roomId" element={<RequireAuth><ChatRoomPage /></RequireAuth>} />
          <Route path="/profil/ubah" element={<RequireAuth><ProfileEditPage /></RequireAuth>} />
          <Route path="/profil/lapak" element={<RequireAuth><MyListingsPage /></RequireAuth>} />
          <Route path="/profil/favorit" element={<RequireAuth><FavoritesPage /></RequireAuth>} />
          <Route path="/profil/ulasan" element={<RequireAuth><ReviewsPage /></RequireAuth>} />
          <Route path="/bantuan" element={<RequireAuth><HelpPage /></RequireAuth>} />

          {/* Portal Moderasi Admin */}
          <Route path="/admin" element={<RequireAdmin><AdminOverviewPage /></RequireAdmin>} />
          <Route path="/admin/laporan" element={<RequireAdmin><AdminReportsPage /></RequireAdmin>} />
          <Route path="/admin/transaksi" element={<RequireAdmin><AdminTransactionsPage /></RequireAdmin>} />
          <Route path="/admin/lapak" element={<RequireAdmin><AdminListingsPage /></RequireAdmin>} />
          <Route path="/admin/pengguna" element={<RequireAdmin><AdminUsersPage /></RequireAdmin>} />
          <Route path="/admin/pengaturan" element={<RequireAdmin><AdminSettingsPage /></RequireAdmin>} />
        </Routes>
      </Suspense>
    </NotificationProvider>
  )
}
