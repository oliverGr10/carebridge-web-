"use client"

import { use } from "react"
import { useRouter } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { ArrowLeft } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { AdminForm } from "@/components/modules/admins/admin-form"
import { NavLink } from "@/components/shared/nav-link"
import { useNavigation } from "@/components/providers/navigation-provider"
import { adminsApi } from "@/lib/api/admins"
import type { EditAdminFormInput } from "@/lib/schemas/admins"

export default function EditarAdministradorPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()
  const { startNavigation } = useNavigation()

  const { data: admin, isLoading } = useQuery({
    queryKey: ["admin-detail", id],
    queryFn: () => adminsApi.get(id),
  })

  async function handleSubmit(values: EditAdminFormInput) {
    await adminsApi.update(id, {
      first_name: values.first_name,
      last_name: values.last_name,
      email: values.email,
      ...(values.new_password ? { password: values.new_password } : {}),
    })
    await queryClient.invalidateQueries({ queryKey: ["admins"] })
    await queryClient.invalidateQueries({ queryKey: ["admin-detail", id] })
    toast.success("Administrador actualizado correctamente")
    startNavigation("Volviendo al detalle del administrador…")
    router.push(`/administradores/${id}`)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <NavLink
        href={`/administradores/${id}`}
        className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" />
        Volver al administrador
      </NavLink>
      <div>
        <h1 className="text-2xl font-semibold">Editar Administrador</h1>
        <p className="text-muted-foreground text-sm">
          Actualiza los datos de la cuenta. Los permisos se gestionan desde el
          detalle.
        </p>
      </div>

      {isLoading || !admin ? (
        <Skeleton className="h-72 w-full" />
      ) : (
        <AdminForm
          key={admin.id}
          mode="edit"
          defaultValues={{
            first_name: admin.first_name,
            last_name: admin.last_name,
            email: admin.email,
            new_password: "",
          }}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  )
}
