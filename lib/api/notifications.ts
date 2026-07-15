import { apiClient } from "@/lib/api/client"
import type { PaginatedResponse } from "@/lib/api/clients"

export type NotificationOrigin = "web" | "app" | "sistema"
export type NotificationAudience = "clientes" | "personal" | "todos"

export type Notification = {
  id: string
  title: string
  message: string
  origin: NotificationOrigin
  audience: NotificationAudience | null
  event_type: string | null
  type: string
  related_order_id: string | null
  created_at: string
  recipients_count: number
}

export type ListNotificationsParams = {
  page?: number
  page_size?: number
  origin?: NotificationOrigin
  type?: string
}

export type CreateNotificationInput = {
  title: string
  message: string
  audience: NotificationAudience
}

export type NotificationRecipient = {
  id: string
  staff_id: string | null
  client_id: string | null
  is_read: boolean
  read_at: string | null
  push_sent: boolean
}

export const notificationsApi = {
  list: (params: ListNotificationsParams) =>
    apiClient.get<PaginatedResponse<Notification>>("/notifications", params),
  create: (data: CreateNotificationInput) =>
    apiClient.post<Notification>("/notifications", data),
  listRecipients: (id: string) =>
    apiClient.get<NotificationRecipient[]>(`/notifications/${id}/recipients`),
}
