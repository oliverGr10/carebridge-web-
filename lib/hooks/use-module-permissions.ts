"use client"

import { useSessionStore } from "@/lib/store/session"

/**
 * Permisos del admin logueado sobre un módulo. Úsalo para ocultar acciones
 * que el backend igualmente rechazaría con 403.
 */
export function useModulePermissions(module: string) {
  const permissions = useSessionStore((s) => s.permissions)
  const p = permissions.find((x) => x.module === module)
  return {
    canView: p?.can_view ?? false,
    canCreate: p?.can_create ?? false,
    canEdit: p?.can_edit ?? false,
    canDelete: p?.can_delete ?? false,
  }
}
