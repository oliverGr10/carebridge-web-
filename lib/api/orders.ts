import { apiClient } from "@/lib/api/client"
import type { PaginatedResponse } from "@/lib/api/clients"
import type { StaffLevel } from "@/lib/api/staff"

export type OrderStatus =
  | "pendiente"
  | "pendiente_asignar_manualmente"
  | "asignado"
  | "completado"
  | "cancelado"
  | "rechazado"

export type OrderOrigin = "app" | "web" | "backoffice"
export type VoucherType = "boleta" | "factura"

export type Order = {
  id: string
  order_number: number
  client_id: string
  client_name: string
  patient_id: string
  patient_name: string
  service_id: string | null
  service_name: string | null
  service_type_id: string | null
  service_type_name: string | null
  status: OrderStatus
  total: number
  origin: OrderOrigin
  created_at: string
  assigned_staff_names?: string[]
}

export type Appointment = {
  id: string
  order_id: string
  staff_id: string
  staff_name: string
  service_type_id: string | null
  scheduled_at: string
  price: number
  status: string
  check_in_at: string | null
  check_out_at: string | null
  rating: number | null
  rating_comment: string | null
}

export type OrderStatusHistoryEntry = {
  previous_status: OrderStatus | null
  new_status: OrderStatus
  changed_by: string
  reason: string | null
  created_at: string
}

export type OrderDetail = Order & {
  service_category_id: string | null
  level: StaffLevel | null
  voucher_type: VoucherType | null
  address: string
  address_reference: string | null
  latitude: number | null
  longitude: number | null
  notes: string | null
  cancelled_reason: string | null
  cancelled_at: string | null
  // Sustancia/frecuencia — solo aplica a tipos de servicio con
  // requires_substance=true (ver catalogApi, ServiceType.requires_substance).
  substance_id: string | null
  substance_name: string | null
  frequency: string | null
  appointments: Appointment[]
  status_history: OrderStatusHistoryEntry[]
}

export type ListOrdersParams = {
  page?: number
  page_size?: number
  status?: OrderStatus
  client_id?: string
  patient_id?: string
  staff_id?: string
  order_number?: number
  search?: string
  service_category_id?: string
  service_id?: string
  service_type_id?: string
  level?: StaffLevel
  origin?: OrderOrigin
  date_from?: string
  date_to?: string
}

export type CreateOrderInput = {
  client_id: string
  patient_id: string
  service_category_id?: string
  service_id?: string
  service_type_id?: string
  level?: StaffLevel
  total: number
  voucher_type: VoucherType
  address: string
  address_reference?: string
  latitude: number
  longitude: number
  notes?: string
  // Obligatorio si el service_type elegido tiene requires_substance=true
  // (backend responde 422 si falta) — ver catalogApi.getTree().
  substance_id?: string
  frequency?: string
}

export type ChangeStatusInput = {
  new_status: OrderStatus
  reason?: string
}

export type CreateAppointmentInput = {
  staff_id: string
  service_type_id?: string
  scheduled_at: string
  price: number
}

export type UpdateAppointmentInput = Partial<{
  staff_id: string
  scheduled_at: string
  check_in_at: string
  check_out_at: string
  rating: number
  rating_comment: string
}>

export const ordersApi = {
  list: (params: ListOrdersParams) =>
    apiClient.get<PaginatedResponse<Order>>("/orders", params),
  get: (id: string) => apiClient.get<OrderDetail>(`/orders/${id}`),
  create: (data: CreateOrderInput) =>
    apiClient.post<OrderDetail>("/orders", data),
  changeStatus: (id: string, data: ChangeStatusInput) =>
    apiClient.patch<OrderDetail>(`/orders/${id}/status`, data),
  addAppointment: (orderId: string, data: CreateAppointmentInput) =>
    apiClient.post<Appointment>(`/orders/${orderId}/appointments`, data),
  updateAppointment: (appointmentId: string, data: UpdateAppointmentInput) =>
    apiClient.patch<Appointment>(`/appointments/${appointmentId}`, data),
}
