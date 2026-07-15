import { apiClient } from "@/lib/api/client"
import type { PaginatedResponse } from "@/lib/api/clients"

export type Profession = "enfermera" | "tecnico"
export type StaffLevel = "nivel_1" | "nivel_2" | "nivel_3"
export type DocumentType = "dni" | "ce" | "pasaporte"
export type Gender = "masculino" | "femenino"

export type Staff = {
  id: string
  profession: Profession
  first_name: string
  last_name: string
  phone: string
  email: string
  levels: StaffLevel[]
  is_active: boolean
}

export type BankAccount = {
  bank_name: string
  account_last4: string
  cci_last4: string
} | null

export type CurrentRate = {
  hourly_rate: number
  shift_rate: number
  sunday_surcharge_percent: number
  effective_from: string
} | null

export type StaffDetail = Staff & {
  document_type: DocumentType
  document_number: string
  gender: Gender
  birth_date: string
  address: string | null
  address_reference: string | null
  cv_url: string | null
  work_experience: string | null
  education: string | null
  origin: string
  bank_account: BankAccount
  current_rate: CurrentRate
}

export type ListStaffParams = {
  page?: number
  page_size?: number
  profession?: Profession
  search?: string
  is_active?: boolean
}

export type BankAccountInput = {
  bank_name: string
  account_number: string
  cci: string
}

export type CreateStaffInput = {
  profession: Profession
  document_type: DocumentType
  document_number: string
  first_name: string
  last_name: string
  gender: Gender
  birth_date: string
  phone: string
  email: string
  address: string
  address_reference?: string
  cv_url?: string
  levels: StaffLevel[]
  work_experience?: string
  education?: string
  bank_account?: BankAccountInput
}

export type UpdateStaffInput = Partial<CreateStaffInput> & {
  is_active?: boolean
}

export type UploadCvResponse = { url: string }

export type ShiftType =
  | "manana"
  | "tarde"
  | "noche"
  | "manana_tarde"
  | "manana_tarde_noche"
  | "tarde_noche"
  | "noche_manana"
  | "no_disponible"

export type Shift = {
  id: string
  staff_id: string
  client_id: string
  date: string
  shift: ShiftType
}

export type CreateShiftInput = {
  client_id: string
  date: string
  shift: ShiftType
}

export type SetRateInput = {
  hourly_rate: number
  shift_rate: number
  sunday_surcharge_percent: number
}

export type ProcedureRate = {
  service_type_id: string
  service_type_name: string
  rate: number
  effective_from: string
}

export type SetProcedureRateInput = {
  service_type_id: string
  rate: number
}

export type Availability = {
  id: string
  staff_id: string
  date: string
  shift: ShiftType
}

export type SetAvailabilityInput = {
  date: string
  shift: ShiftType
}

export type AllStaffShift = {
  id: string
  staff_id: string
  staff_name: string
  client_id: string
  client_name: string
  date: string
  shift: ShiftType
}

export type AllStaffAvailability = {
  id: string
  staff_id: string
  staff_name: string
  date: string
  shift: ShiftType
}

export type DateRangeParams = {
  date_from: string
  date_to: string
}

export const staffApi = {
  list: (params: ListStaffParams) =>
    apiClient.get<PaginatedResponse<Staff>>("/staff", params),
  get: (id: string) => apiClient.get<StaffDetail>(`/staff/${id}`),
  generateCredentials: (id: string) =>
    apiClient.post<{ message: string; temporary_password: string }>(
      `/staff/${id}/credentials`
    ),
  create: (data: CreateStaffInput) =>
    apiClient.post<StaffDetail>("/staff", data),
  update: (id: string, data: UpdateStaffInput) =>
    apiClient.patch<StaffDetail>(`/staff/${id}`, data),
  delete: (id: string) => apiClient.delete<void>(`/staff/${id}`),
  uploadCv: (file: File) =>
    apiClient.upload<UploadCvResponse>("/staff/documents/cv", file),
  listShifts: (id: string, params?: { date_from?: string; date_to?: string }) =>
    apiClient.get<Shift[]>(`/staff/${id}/shifts`, params),
  createShift: (id: string, data: CreateShiftInput) =>
    apiClient.post<Shift>(`/staff/${id}/shifts`, data),
  deleteShift: (id: string, shiftId: string) =>
    apiClient.delete<void>(`/staff/${id}/shifts/${shiftId}`),
  setRate: (id: string, data: SetRateInput) =>
    apiClient.post<StaffDetail>(`/staff/${id}/rate`, data),
  listProcedureRates: (id: string) =>
    apiClient.get<ProcedureRate[]>(`/staff/${id}/procedure-rates`),
  setProcedureRate: (id: string, data: SetProcedureRateInput) =>
    apiClient.post<ProcedureRate>(`/staff/${id}/procedure-rates`, data),
  listAvailability: (id: string, year: number, month: number) =>
    apiClient.get<Availability[]>(`/staff/${id}/availability`, { year, month }),
  setAvailability: (id: string, data: SetAvailabilityInput) =>
    apiClient.post<Availability>(`/staff/${id}/availability`, data),
  deleteAvailability: (id: string, availabilityId: string) =>
    apiClient.delete<void>(`/staff/${id}/availability/${availabilityId}`),
  listAllShifts: (params: DateRangeParams) =>
    apiClient.get<AllStaffShift[]>("/staff/shifts", params),
  listAllAvailability: (params: DateRangeParams) =>
    apiClient.get<AllStaffAvailability[]>("/staff/availability", params),
}
