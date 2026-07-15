import { apiClient } from "@/lib/api/client"
import type { Profession, ShiftType } from "@/lib/api/staff"

export type RolEntry = {
  staff_id: string
  staff_name: string
  profession: Profession
  date: string
  shift: ShiftType
  client_id: string | null
  client_name: string | null
  patient_name: string | null
  service_type_name: string | null
}

export type RolReport = {
  period: string
  total_staff: number
  total_shifts: number
  entries: RolEntry[]
}

export type ReportDateRangeParams = {
  date_from: string
  date_to: string
  staff_id?: string
  client_id?: string
}

export const reportsApi = {
  getRol: (params: ReportDateRangeParams) =>
    apiClient.get<RolReport>("/reports/rol", params),
  exportRol: (params: ReportDateRangeParams) =>
    apiClient.getBlob("/reports/rol/export", params),
}
