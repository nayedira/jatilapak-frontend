import { request } from './client'
import { authSession } from '../session'
import type { PageMeta } from './products'

const tok = () => authSession.token()

export type NotificationType =
  | 'chat_message'
  | 'cod_proposed'
  | 'cod_agreed'
  | 'product_sold'
  | 'review_received'
  | 'report_resolved'
  | 'favorite_update'

export interface NotificationItem {
  notification_id: string
  type: NotificationType
  title: string
  body: string
  action_url: string
  is_read: boolean
  read_at?: string | null
  created_at: string
}

export interface NotificationListResponse {
  items: NotificationItem[]
  unread_count: number
  meta: PageMeta
}

export function listNotifications(opts: { page?: number; limit?: number; unreadOnly?: boolean } = {}) {
  const p = new URLSearchParams({
    page: String(opts.page ?? 1),
    limit: String(opts.limit ?? 30),
  })
  if (opts.unreadOnly) p.set('unread_only', 'true')
  return request<NotificationListResponse>('GET', `/notifications?${p.toString()}`, undefined, tok())
}

export function markNotificationRead(notificationId: string) {
  return request<{ notification_id: string; is_read: boolean }>(
    'PATCH',
    `/notifications/${encodeURIComponent(notificationId)}/read`,
    undefined,
    tok(),
  )
}

export function markAllNotificationsRead() {
  return request<{ unread_count: number }>('POST', '/notifications/read-all', undefined, tok())
}
