import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type NotificationItem,
} from '../lib/api/notifications'
import { ApiError } from '../lib/api/client'
import { authSession } from '../lib/session'
import NotificationSheet from '../components/NotificationSheet'

interface NotificationContextValue {
  items: NotificationItem[]
  unreadCount: number
  loading: boolean
  error: string
  open: boolean
  openPanel: () => void
  closePanel: () => void
  refresh: () => Promise<void>
  markRead: (id: string) => Promise<void>
  markAllRead: () => Promise<void>
}

const NotificationContext = createContext<NotificationContextValue | null>(null)

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)

  const refresh = useCallback(async () => {
    if (!authSession.token()) {
      setItems([])
      setUnreadCount(0)
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await listNotifications({ page: 1, limit: 30 })
      setItems(res.items ?? [])
      setUnreadCount(res.unread_count ?? 0)
    } catch (err) {
      if (err instanceof ApiError && err.httpStatus === 401) {
        setItems([])
        setUnreadCount(0)
      } else {
        setError(err instanceof ApiError ? err.message : 'Gagal memuat notifikasi.')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible' && authSession.token()) {
        void refresh()
      }
    }, 35000)
    const onFocus = () => {
      if (authSession.token()) void refresh()
    }
    window.addEventListener('focus', onFocus)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', onFocus)
    }
  }, [refresh])

  const openPanel = useCallback(() => {
    setOpen(true)
    void refresh()
  }, [refresh])

  const closePanel = useCallback(() => setOpen(false), [])

  const markRead = useCallback(async (id: string) => {
    setItems((prev) => {
      const target = prev.find((n) => n.notification_id === id)
      if (target && !target.is_read) {
        setUnreadCount((c) => Math.max(0, c - 1))
      }
      return prev.map((n) => (n.notification_id === id ? { ...n, is_read: true } : n))
    })
    try {
      await markNotificationRead(id)
    } catch {
      // biarkan state optimistik, sinkron ulang saat refresh berikutnya
    }
  }, [])

  const markAllRead = useCallback(async () => {
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })))
    setUnreadCount(0)
    try {
      await markAllNotificationsRead()
    } catch {
      void refresh()
    }
  }, [refresh])

  return (
    <NotificationContext.Provider
      value={{ items, unreadCount, loading, error, open, openPanel, closePanel, refresh, markRead, markAllRead }}
    >
      {children}
      <NotificationSheet />
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotifications harus dipakai di dalam NotificationProvider')
  return ctx
}
