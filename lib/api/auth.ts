import { apiClient } from "@/lib/api/client"
import type { ModulePermission } from "@/lib/store/session"
import type { ForgotPasswordInput, LoginInput } from "@/lib/schemas/auth"

export type LoginResponse = {
  access_token: string
  refresh_token: string
  token_type: string
  admin_id: string
  admin_name: string
  permissions: ModulePermission[]
}

export type MeResponse = {
  id: string
  email: string
  first_name: string
  last_name: string
  is_active: boolean
  last_login_at: string | null
  permissions: ModulePermission[]
}

export const authApi = {
  login: (data: LoginInput) =>
    apiClient.post<LoginResponse>("/auth/login", data, { skipAuth: true }),
  me: () => apiClient.get<MeResponse>("/auth/me"),
  forgotPassword: (data: ForgotPasswordInput) =>
    apiClient.post<void>("/auth/forgot-password", data, { skipAuth: true }),
  resetPassword: (data: { token: string; new_password: string }) =>
    apiClient.post<void>("/auth/reset-password", data, { skipAuth: true }),
}
