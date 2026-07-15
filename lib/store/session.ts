import { create } from "zustand"
import { persist } from "zustand/middleware"

export type ModulePermission = {
  module: string
  can_view: boolean
  can_create: boolean
  can_edit: boolean
  can_delete: boolean
}

export type Admin = {
  id: string
  name: string
  email?: string
}

type SessionState = {
  admin: Admin | null
  permissions: ModulePermission[]
  accessToken: string | null
  refreshToken: string | null
  hasHydrated: boolean
  setSession: (params: {
    admin: Admin
    permissions: ModulePermission[]
    accessToken: string
    refreshToken: string
  }) => void
  setAccessToken: (accessToken: string) => void
  setAdminEmail: (email: string) => void
  clearSession: () => void
  setHasHydrated: (value: boolean) => void
  can: (
    module: string,
    action: "can_view" | "can_create" | "can_edit" | "can_delete"
  ) => boolean
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      admin: null,
      permissions: [],
      accessToken: null,
      refreshToken: null,
      hasHydrated: false,
      setSession: ({ admin, permissions, accessToken, refreshToken }) =>
        set({ admin, permissions, accessToken, refreshToken }),
      setAccessToken: (accessToken) => set({ accessToken }),
      setAdminEmail: (email) =>
        set((state) => ({
          admin: state.admin ? { ...state.admin, email } : state.admin,
        })),
      clearSession: () =>
        set({
          admin: null,
          permissions: [],
          accessToken: null,
          refreshToken: null,
        }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
      can: (module, action) =>
        get().permissions.some((p) => p.module === module && p[action]),
    }),
    {
      name: "icn-session",
      partialize: (state) => ({
        admin: state.admin,
        permissions: state.permissions,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
