"use client"

import { use } from "react"
import { useRouter } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { ArrowLeft } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { StaffForm } from "@/components/modules/staff/staff-form"
import { NavLink } from "@/components/shared/nav-link"
import { useNavigation } from "@/components/providers/navigation-provider"
import { staffApi } from "@/lib/api/staff"
import { toStaffPayload, type StaffFormInput } from "@/lib/schemas/staff"

export default function EditarPersonalPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()
  const { startNavigation } = useNavigation()

  const { data: staff, isLoading } = useQuery({
    queryKey: ["staff-detail", id],
    queryFn: () => staffApi.get(id),
  })

  async function handleSubmit(values: StaffFormInput) {
    await staffApi.update(id, toStaffPayload(values))
    await queryClient.invalidateQueries({ queryKey: ["staff"] })
    await queryClient.invalidateQueries({ queryKey: ["staff-detail", id] })
    toast.success("Personal actualizado correctamente")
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
        <h1 className="text-2xl font-semibold">Editar Personal</h1>
        <p className="text-muted-foreground text-sm">
          Actualiza los datos del colaborador.
        </p>
      </div>

      {isLoading || !staff ? (
        <div className="space-y-4">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : (
        <StaffForm
          key={staff.id}
          mode="edit"
          defaultValues={{
            profession: staff.profession,
            document_type: staff.document_type,
            document_number: staff.document_number,
            first_name: staff.first_name,
            last_name: staff.last_name,
            gender: staff.gender,
            birth_date: staff.birth_date,
            phone: staff.phone,
            email: staff.email,
            address: staff.address ?? "",
            address_reference: staff.address_reference ?? "",
            cv_url: staff.cv_url ?? "",
            levels: staff.levels,
            work_experience: staff.work_experience ?? "",
            education: staff.education ?? "",
          }}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  )
}
