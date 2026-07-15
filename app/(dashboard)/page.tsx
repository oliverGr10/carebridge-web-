"use client"

import { useSessionStore } from "@/lib/store/session"

export default function DashboardHomePage() {
  const admin = useSessionStore((s) => s.admin)

  return (
    <div className="space-y-1">
      <h1 className="text-2xl font-semibold">
        Hola{admin ? `, ${admin.name}` : ""}
      </h1>
      <p className="text-muted-foreground">
        Selecciona un módulo del menú lateral para empezar.
      </p>
    </div>
  )
}
