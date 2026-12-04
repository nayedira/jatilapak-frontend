import { createContext, useContext } from 'react'
import type { NotificationItem } from '../lib/api/notifications'

export interface NotificationContextValue {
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

export const NotificationContext = createContext<NotificationContextValue | null>(null)

export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotifications harus dipakai di dalam NotificationProvider')
  return ctx
}
