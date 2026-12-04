import { Bell } from 'react-feather'
import { useNotifications } from '../contexts/NotificationContext'

interface Props {
  size?: number
}

export default function NotificationBell({ size = 22 }: Props) {
  const { unreadCount, openPanel } = useNotifications()
  const label = unreadCount > 0 ? `Notifikasi (${unreadCount} belum dibaca)` : 'Notifikasi'

  return (
    <button type="button" className="icon-plain notif-bell" aria-label={label} onClick={openPanel}>
      <Bell size={size} color="#110E0F" />
      {unreadCount > 0 && (
        <span className="notif-badge" aria-hidden="true">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </button>
  )
}
