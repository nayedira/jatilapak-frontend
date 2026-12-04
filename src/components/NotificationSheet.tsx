import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Check, MapPin, MessageCircle, Package, Shield, Star, X } from 'react-feather'
import { useNotifications } from '../contexts/NotificationContext'
import type { NotificationItem, NotificationType } from '../lib/api/notifications'
import { fmtListTime } from '../lib/format'

function NotifIcon({ type }: { type: NotificationType }) {
  switch (type) {
    case 'chat_message':
      return <MessageCircle size={18} color="#C1082E" />
    case 'cod_proposed':
    case 'cod_agreed':
      return <MapPin size={18} color="#C1082E" />
    case 'review_received':
      return <Star size={18} color="#C1082E" />
    case 'report_resolved':
      return <Shield size={18} color="#C1082E" />
    case 'product_sold':
    case 'favorite_update':
      return <Package size={18} color="#C1082E" />
    default:
      return <Bell size={18} color="#C1082E" />
  }
}

export default function NotificationSheet() {
  const navigate = useNavigate()
  const { items, unreadCount, loading, error, open, closePanel, markRead, markAllRead } = useNotifications()
  const [unreadOnly, setUnreadOnly] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePanel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, closePanel])

  if (!open) return null

  const shown = unreadOnly ? items.filter((n) => !n.is_read) : items

  function handleSelect(item: NotificationItem) {
    if (!item.is_read) {
      void markRead(item.notification_id)
    }
    closePanel()
    if (item.action_url) {
      navigate(item.action_url)
    }
  }

  return (
    <div className="layer">
      <div className="layer-overlay" onClick={closePanel} />
      <section className="sheet notif-sheet" role="dialog" aria-modal="true" aria-label="Notifikasi">
        <div className="sheet-grab" aria-hidden="true" />
        <div className="notif-head">
          <h2 className="sheet-title big">Notifikasi</h2>
          <button type="button" className="close-dot" aria-label="Tutup" onClick={closePanel}>
            <X size={16} color="#fff" strokeWidth={2.5} />
          </button>
        </div>

        <div className="notif-toolbar">
          <div className="notif-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={!unreadOnly}
              className={`tab${!unreadOnly ? ' on' : ''}`}
              onClick={() => setUnreadOnly(false)}
            >
              Semua
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={unreadOnly}
              className={`tab${unreadOnly ? ' on' : ''}`}
              onClick={() => setUnreadOnly(true)}
            >
              Belum Dibaca{unreadCount > 0 ? ` (${unreadCount})` : ''}
            </button>
          </div>
          {unreadCount > 0 && (
            <button type="button" className="notif-read-all" onClick={() => void markAllRead()}>
              <Check size={14} /> Tandai semua
            </button>
          )}
        </div>

        <div className="notif-list">
          {loading && items.length === 0 && (
            <>
              <div className="skeleton" style={{ height: 68, marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 68 }} />
            </>
          )}
          {!loading && error && <p className="field-error" role="alert">{error}</p>}
          {!loading && !error && shown.length === 0 && (
            <div className="notif-empty">
              <div className="notif-empty-icon"><Bell size={28} color="#737373" /></div>
              <p>{unreadOnly ? 'Tidak ada notifikasi yang belum dibaca.' : 'Belum ada notifikasi saat ini.'}</p>
            </div>
          )}
          {shown.map((item) => (
            <button
              key={item.notification_id}
              type="button"
              className={`notif-item${item.is_read ? '' : ' unread'}`}
              onClick={() => handleSelect(item)}
            >
              <span className="notif-icon"><NotifIcon type={item.type} /></span>
              <span className="notif-content">
                <span className="notif-row-top">
                  <strong>{item.title}</strong>
                  <time>{fmtListTime(item.created_at)}</time>
                </span>
                <span className="notif-body">{item.body}</span>
              </span>
              {!item.is_read && <span className="unread-dot" aria-label="Belum dibaca" />}
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
