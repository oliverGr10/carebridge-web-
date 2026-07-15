import { apiClient } from "@/lib/api/client"

export type MyNotification = {
  recipient_id: string
  notification_id: string
  title: string
  message: string
  type: string
  related_order_id: string | null
  is_read: boolean
  read_at: string | null
  created_at: string
}

export type ListMyNotificationsParams = {
  unread_only?: boolean
  limit?: number
}

export const notificationsMineApi = {
  unreadCount: () =>
    apiClient.get<{ count: number }>("/notifications/mine/unread-count"),
  list: (params?: ListMyNotificationsParams) =>
    apiClient.get<MyNotification[]>("/notifications/mine", params),
  markRead: (recipientId: string) =>
    apiClient.patch<void>(`/notifications/mine/read/${recipientId}`),
}
