"use client"

import { use } from "react"
import { useRouter } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { ArrowLeft } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { ClientForm } from "@/components/modules/clients/client-form"
import { NavLink } from "@/components/shared/nav-link"
import { useNavigation } from "@/components/providers/navigation-provider"
import { clientsApi } from "@/lib/api/clients"
import type { ClientFormInput } from "@/lib/schemas/clients"

export default function EditarClientePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()
  const { startNavigation } = useNavigation()

  const { data: client, isLoading } = useQuery({
    queryKey: ["client", id],
    queryFn: () => clientsApi.get(id),
  })

  async function handleSubmit(values: ClientFormInput) {
    if (values.client_type === "empresa") {
      await clientsApi.update(id, {
        email: values.email,
        phone: values.phone,
        landline: values.landline || undefined,
        address: values.address,
        address_reference: values.address_reference || undefined,
        latitude: values.latitude,
        longitude: values.longitude,
        ruc: values.ruc,
        business_name: values.business_name,
        legal_rep_first_name: values.legal_rep_first_name,
        legal_rep_last_name: values.legal_rep_last_name,
        manager_first_name: values.manager_first_name,
        manager_last_name: values.manager_last_name,
      })
    } else {
      await clientsApi.update(id, {
        email: values.email,
        phone: values.phone,
        landline: values.landline || undefined,
        address: values.address,
        address_reference: values.address_reference || undefined,
        latitude: values.latitude,
        longitude: values.longitude,
        document_type: values.document_type,
        document_number: values.document_number,
        first_name: values.first_name,
        last_name: values.last_name,
        gender: values.gender,
        birth_date: values.birth_date,
      })
    }

    await queryClient.invalidateQueries({ queryKey: ["clients"] })
    await queryClient.invalidateQueries({ queryKey: ["client", id] })
    toast.success("Cliente actualizado correctamente")
    startNavigation("Volviendo al listado de clientes…")
    router.push("/clientes")
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <NavLink
        href="/clientes"
        className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" />
        Volver a Clientes
      </NavLink>
      <div>
        <h1 className="text-2xl font-semibold">Editar Cliente</h1>
        <p className="text-muted-foreground text-sm">
          Actualiza los datos de contacto y ubicación del cliente.
        </p>
      </div>

      {isLoading || !client ? (
        <div className="space-y-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <ClientForm
          key={client.id}
          mode="edit"
          defaultValues={
            client.client_type === "empresa"
              ? {
                  client_type: "empresa",
                  email: client.email,
                  phone: client.phone,
                  landline: client.landline ?? "",
                  address: client.address,
                  address_reference: client.address_reference ?? "",
                  latitude: client.latitude,
                  longitude: client.longitude,
                  consent_given: client.consent_given as true,
                  ruc: client.ruc ?? "",
                  business_name: client.business_name ?? "",
                  legal_rep_first_name: client.legal_rep_first_name ?? "",
                  legal_rep_last_name: client.legal_rep_last_name ?? "",
                  manager_first_name: client.manager_first_name ?? "",
                  manager_last_name: client.manager_last_name ?? "",
                }
              : {
                  client_type: "persona_natural",
                  email: client.email,
                  phone: client.phone,
                  landline: client.landline ?? "",
                  address: client.address,
                  address_reference: client.address_reference ?? "",
                  latitude: client.latitude,
                  longitude: client.longitude,
                  consent_given: client.consent_given as true,
                  document_type: client.document_type ?? "dni",
                  document_number: client.document_number ?? "",
                  first_name: client.first_name ?? "",
                  last_name: client.last_name ?? "",
                  gender: client.gender ?? "masculino",
                  birth_date: client.birth_date ?? "",
                }
          }
          onSubmit={handleSubmit}
        />
      )}
    </div>
  )
}
