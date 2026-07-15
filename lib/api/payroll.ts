import { apiClient } from "@/lib/api/client"

export type PayrollPeriod = {
  // null cuando el GET devuelve una vista previa aún no persistida
  id: string | null
  year: number
  month: number
  is_closed: boolean
}

export type PayrollEntry = {
  // null = vista previa calculada al vuelo; usar calculateStaffEntry para persistir
  id: string | null
  period: PayrollPeriod
  staff_id: string
  total_shifts: number
  sunday_shifts: number
  holiday_shifts: number
  procedures_count: number
  extra_shifts: number
  discount_shifts: number
  gross_amount: number
  deductions: number
  net_amount: number
  regular_amount: number
  sunday_amount: number
  holiday_amount: number
  procedures_amount: number
  notes: string | null
}

export type UpdatePayrollEntryInput = Partial<{
  extra_shifts: number
  discount_shifts: number
  notes: string
}>

export const payrollApi = {
  listPeriods: () => apiClient.get<PayrollPeriod[]>("/payroll/periods"),
  createPeriod: (data: { year: number; month: number }) =>
    apiClient.post<PayrollPeriod>("/payroll/periods", data),
  getStaffEntry: (staffId: string, year: number, month: number) =>
    apiClient.get<PayrollEntry>(`/payroll/staff/${staffId}`, { year, month }),
  calculateStaffEntry: (staffId: string, year: number, month: number) =>
    apiClient.post<PayrollEntry>(
      `/payroll/staff/${staffId}/calculate?year=${year}&month=${month}`
    ),
  updateEntry: (entryId: string, data: UpdatePayrollEntryInput) =>
    apiClient.patch<PayrollEntry>(`/payroll/entries/${entryId}`, data),
}
