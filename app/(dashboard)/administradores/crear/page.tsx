"use client"

import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { ArrowLeft } from "lucide-react"

import { AdminForm } from "@/components/modules/admins/admin-form"
import { NavLink } from "@/components/shared/nav-link"
import { useNavigation } from "@/components/providers/navigation-provider"
import { adminsApi } from "@/lib/api/admins"
import type { CreateAdminFormInput } from "@/lib/schemas/admins"

export default function CrearAdministradorPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { startNavigation } = useNavigation()

  async function handleSubmit(values: CreateAdminFormInput) {
    const admin = await adminsApi.create(values)
    await queryClient.invalidateQueries({ queryKey: ["admins"] })
    toast.success("Administrador creado. Ahora asígnale sus permisos.")
    startNavigation("Abriendo el nuevo administrador…")
    router.push(`/administradores/${admin.id}`)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <NavLink
        href="/administradores"
        className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" />
        Volver a Administradores
      </NavLink>
      <div>
        <h1 className="text-2xl font-semibold">Crear Administrador</h1>
        <p className="text-muted-foreground text-sm">
          Registra una nueva cuenta con acceso al backoffice. Los permisos se
          asignan después de crearla.
        </p>
      </div>
      <AdminForm mode="create" onSubmit={handleSubmit} />
    </div>
  )
}
