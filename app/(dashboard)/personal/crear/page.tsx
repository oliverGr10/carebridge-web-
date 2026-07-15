"use client"

import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { ArrowLeft } from "lucide-react"

import { StaffForm } from "@/components/modules/staff/staff-form"
import { NavLink } from "@/components/shared/nav-link"
import { useNavigation } from "@/components/providers/navigation-provider"
import { staffApi } from "@/lib/api/staff"
import { toStaffPayload, type StaffFormInput } from "@/lib/schemas/staff"

export default function CrearPersonalPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { startNavigation } = useNavigation()

  async function handleSubmit(values: StaffFormInput) {
    await staffApi.create(toStaffPayload(values))
    await queryClient.invalidateQueries({ queryKey: ["staff"] })
    toast.success("Personal creado correctamente")
    startNavigation("Volviendo al listado de personal…")
    router.push("/personal")
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <NavLink
        href="/personal"
        className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" />
        Volver a Personal
      </NavLink>
      <div>
        <h1 className="text-2xl font-semibold">Crear Personal</h1>
        <p className="text-muted-foreground text-sm">
          Registra una enfermera o técnico como nuevo colaborador.
        </p>
      </div>
      <StaffForm mode="create" onSubmit={handleSubmit} />
    </div>
  )
}
