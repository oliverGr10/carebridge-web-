import { apiClient } from "@/lib/api/client"

export type Admin = {
  id: string
  email: string
  first_name: string
  last_name: string
  is_active: boolean
  last_login_at: string | null
}

export type AdminPermission = {
  module: string
  can_view: boolean
  can_create: boolean
  can_edit: boolean
  can_delete: boolean
}

export type AdminDetail = Admin & {
  permissions: AdminPermission[]
}

export type CreateAdminInput = {
  email: string
  password: string
  first_name: string
  last_name: string
}

export type UpdateAdminInput = Partial<{
  email: string
  first_name: string
  last_name: string
  password: string
  is_active: boolean
}>

export type PermissionInput = {
  module_code: string
  can_view: boolean
  can_create: boolean
  can_edit: boolean
  can_delete: boolean
}

export const adminsApi = {
  list: () => apiClient.get<Admin[]>("/admins"),
  get: (id: string) => apiClient.get<AdminDetail>(`/admins/${id}`),
  create: (data: CreateAdminInput) =>
    apiClient.post<AdminDetail>("/admins", data),
  update: (id: string, data: UpdateAdminInput) =>
    apiClient.patch<AdminDetail>(`/admins/${id}`, data),
  delete: (id: string) => apiClient.delete<void>(`/admins/${id}`),
  setPermissions: (id: string, permissions: PermissionInput[]) =>
    apiClient.put<AdminPermission[]>(`/admins/${id}/permisos`, {
      permissions,
    }),
}
