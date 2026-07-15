import { apiClient } from "@/lib/api/client"
import type { ShiftType } from "@/lib/api/staff"

export type Holiday = {
  id: string
  date: string
  name: string
  percentage_client: number
  percentage_staff: number
  shift: ShiftType
  is_active: boolean
}

// El backend trata PATCH como reemplazo completo (igual que Inventario):
// omitir un campo lo marca "Field required", no lo deja igual. Por eso el
// input de edición exige todos los campos, no Partial<>.
export type CreateHolidayInput = {
  date: string
  name: string
  percentage_client: number
  percentage_staff: number
  shift: ShiftType
}
export type UpdateHolidayInput = CreateHolidayInput & { is_active: boolean }

export const holidaysApi = {
  list: (year: number) => apiClient.get<Holiday[]>("/holidays", { year }),
  create: (data: CreateHolidayInput) =>
    apiClient.post<Holiday>("/holidays", data),
  update: (id: string, data: UpdateHolidayInput) =>
    apiClient.patch<Holiday>(`/holidays/${id}`, data),
  delete: (id: string) => apiClient.delete<void>(`/holidays/${id}`),
}
