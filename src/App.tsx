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
import SearchPage from './pages/SearchPage'
import SearchResultsPage from './pages/SearchResultsPage'
import ProductDetailPage from './pages/ProductDetailPage'
import MessagesPage from './pages/MessagesPage'
import ChatRoomPage from './pages/ChatRoomPage'
import ProfilePage from './pages/ProfilePage'
import ProfileEditPage from './pages/ProfileEditPage'
import MyListingsPage from './pages/MyListingsPage'
import FavoritesPage from './pages/FavoritesPage'
import ReviewsPage from './pages/ReviewsPage'
import HelpPage from './pages/HelpPage'
import RequireAdmin from './components/RequireAdmin'
import AdminOverviewPage from './pages/admin/AdminOverviewPage'
import AdminReportsPage from './pages/admin/AdminReportsPage'
import AdminTransactionsPage from './pages/admin/AdminTransactionsPage'
import AdminListingsPage from './pages/admin/AdminListingsPage'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'

export default function App() {
  return (
    <NotificationProvider>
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
    </NotificationProvider>
  )
}