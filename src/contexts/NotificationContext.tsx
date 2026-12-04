import { useCallback, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type NotificationListResponse,
} from '../lib/api/notifications'
import { ApiError } from '../lib/api/client'
import { authSession } from '../lib/session'
import { queryClient } from '../lib/queryClient'
import NotificationSheet from '../components/NotificationSheet'
import { NotificationContext } from './useNotifications'

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const hasToken = Boolean(authSession.token())

  const q = useQuery<NotificationListResponse>({
    queryKey: ['notifications'],
    queryFn: () => listNotifications({ page: 1, limit: 30 }),
    enabled: hasToken,
    staleTime: 20_000,
    refetchInterval: 35_000,
  })

  const refresh = useCallback(async () => {
    if (!authSession.token()) return
    await q.refetch()
  }, [q])

  const openPanel = useCallback(() => {
    setOpen(true)
    if (authSession.token()) void q.refetch()
  }, [q])

  const closePanel = useCallback(() => setOpen(false), [])

  const markRead = useCallback(async (id: string) => {
    queryClient.setQueryData<NotificationListResponse>(['notifications'], (old) => {
      if (!old) return old
      const target = old.items.find((n) => n.notification_id === id)
      const dec = target && !target.is_read ? 1 : 0
      return {
        ...old,
        unread_count: Math.max(0, old.unread_count - dec),
        items: old.items.map((n) => (n.notification_id === id ? { ...n, is_read: true } : n)),
      }
    })
    try {
      await markNotificationRead(id)
    } catch {
      // sinkron ulang saat refresh berikutnya
    }
  }, [])

  const markAllRead = useCallback(async () => {
    queryClient.setQueryData<NotificationListResponse>(['notifications'], (old) => {
      if (!old) return old
      return {
        ...old,
        unread_count: 0,
        items: old.items.map((n) => ({ ...n, is_read: true })),
      }
    })
    try {
      await markAllNotificationsRead()
    } catch {
      void q.refetch()
    }
  }, [q])

  const items = q.data?.items ?? []
  const unreadCount = q.data?.unread_count ?? 0
  const loading = q.isPending && hasToken
  const error = q.error && !(q.error instanceof ApiError && q.error.httpStatus === 401)
    ? (q.error instanceof ApiError ? q.error.message : 'Gagal memuat notifikasi.')
    : ''

  return (
    <NotificationContext.Provider
      value={{ items, unreadCount, loading, error, open, openPanel, closePanel, refresh, markRead, markAllRead }}
    >
      {children}
      <NotificationSheet />
    </NotificationContext.Provider>
  )
}
