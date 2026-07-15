"use client"

import type { ModulePermission } from "@/lib/store/session"
import { useSessionStore } from "@/lib/store/session"

type PermissionGateProps = {
  module: string
  action?: keyof Omit<ModulePermission, "module">
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function PermissionGate({
  module,
  action = "can_view",
  children,
  fallback = null,
}: PermissionGateProps) {
  const allowed = useSessionStore((s) => s.can(module, action))
  return allowed ? <>{children}</> : <>{fallback}</>
}
