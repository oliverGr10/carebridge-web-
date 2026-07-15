"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { authApi } from "@/lib/api/auth"
import { useSessionStore } from "@/lib/store/session"

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const hasHydrated = useSessionStore((s) => s.hasHydrated)
  const accessToken = useSessionStore((s) => s.accessToken)
  const adminEmail = useSessionStore((s) => s.admin?.email)
  const setAdminEmail = useSessionStore((s) => s.setAdminEmail)

  useEffect(() => {
    if (hasHydrated && !accessToken) {
      router.replace("/login")
    }
  }, [hasHydrated, accessToken, router])

  useEffect(() => {
    if (!accessToken || adminEmail) return
    authApi
      .me()
      .then((data) => setAdminEmail(data.email))
      .catch(() => {
        // Si falla, el correo simplemente no se muestra; no bloquea el dashboard.
      })
  }, [accessToken, adminEmail, setAdminEmail])

  if (!hasHydrated || !accessToken) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center">
        <Loader2 className="text-muted-foreground size-6 animate-spin" />
      </div>
    )
  }

  return <>{children}</>
}
