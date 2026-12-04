import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Bell,
  DollarSign,
  Home,
  LogOut,
  Menu,
  Search,
  Settings,
  ShoppingBag,
  Users,
  X,
} from 'react-feather'
import { authSession } from '../../lib/session'
import { logoutSession } from '../../lib/api/auth'
import { initials } from '../../lib/format'

interface Props {
  title: string
  pendingCount?: number
  searchValue?: string
  onSearchSubmit?: (q: string) => void
  children: ReactNode
}

const NAV_ITEMS = [
  { to: '/admin', label: 'Ringkasan', icon: Home, end: true, soon: false },
  { to: '/admin/laporan', label: 'Laporan', icon: AlertCircle, end: false, soon: false },
  { to: '/admin/transaksi', label: 'Transaksi', icon: DollarSign, end: false, soon: false },
  { to: '/admin/lapak', label: 'Lapak', icon: ShoppingBag, end: false, soon: false },
  { to: '/admin/pengguna', label: 'Pengguna', icon: Users, end: false, soon: false },
  { to: '/admin/pengaturan', label: 'Pengaturan', icon: Settings, end: false, soon: false },
] as const

export default function AdminLayout({ title, pendingCount = 0, searchValue = '', onSearchSubmit, children }: Props) {
  const navigate = useNavigate()
  const user = authSession.user()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [globalQ, setGlobalQ] = useState(searchValue)

  function handleLogout() {
    if (window.confirm('Keluar dari Portal Admin JatiLapak?')) {
      void logoutSession()
      navigate('/login', { replace: true })
    }
  }

  function handleGlobalSearch(e: FormEvent) {
    e.preventDefault()
    const clean = globalQ.trim()
    if (onSearchSubmit) {
      onSearchSubmit(clean)
      return
    }
    navigate(clean ? `/admin/laporan?q=${encodeURIComponent(clean)}` : '/admin/laporan')
  }

  return (
    <div className="adm-shell">
      <div
        className={`adm-scrim${sidebarOpen ? ' open' : ''}`}
        aria-hidden="true"
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`adm-sidebar${sidebarOpen ? ' open' : ''}`} aria-label="Navigasi Portal Admin">
        <div className="adm-brand">
          <Link to="/admin" className="adm-brand-title" onClick={() => setSidebarOpen(false)}>
            <strong>JatiLapak</strong>
            <span>Portal Admin</span>
          </Link>
          <button
            type="button"
            className="adm-sidebar-close"
            aria-label="Tutup menu"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="adm-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `adm-nav-item${isActive ? ' active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.to === '/admin/laporan' && pendingCount > 0 && (
                  <span className="adm-nav-badge count" aria-label={`${pendingCount} laporan menunggu`}>
                    {pendingCount}
                  </span>
                )}
                {item.soon && <span className="adm-nav-badge">Segera</span>}
              </NavLink>
            )
          })}
        </nav>

        <div className="adm-sidebar-foot">
          <button type="button" className="adm-logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>

      <div className="adm-body">
        <header className="adm-topbar">
          <div className="adm-topbar-left">
            <button
              type="button"
              className="adm-menu-toggle"
              aria-label="Buka navigasi"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <h1 className="adm-page-title">{title}</h1>
          </div>

          <div className="adm-topbar-right">
            <form className="adm-global-search" role="search" onSubmit={handleGlobalSearch}>
              <Search size={16} color="#6b6b6b" />
              <input
                type="search"
                placeholder="Cari laporan, nama, ID..."
                aria-label="Cari di Portal Admin"
                value={globalQ}
                onChange={(e) => setGlobalQ(e.target.value)}
              />
            </form>

            <button
              type="button"
              className="adm-icon-circle"
              aria-label={`Notifikasi laporan${pendingCount > 0 ? ` (${pendingCount} menunggu)` : ''}`}
              title={pendingCount > 0 ? `${pendingCount} laporan menunggu moderasi` : 'Tidak ada laporan menunggu'}
              onClick={() => navigate('/admin/laporan?status=Pending')}
            >
              <Bell size={18} />
              {pendingCount > 0 && <span className="adm-notif-dot" />}
            </button>

            <div className="adm-user-chip">
              <div className="adm-avatar" aria-hidden="true">
                {initials(user?.nama_lengkap ?? 'Admin')}
              </div>
              <div className="adm-user-meta">
                <strong>{user?.nama_lengkap ?? 'Admin Portal'}</strong>
                <span>{user?.email_kampus ?? 'admin@mail.unpad.ac.id'}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="adm-content">{children}</main>
      </div>
    </div>
  )
}
