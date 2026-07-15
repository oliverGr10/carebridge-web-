"use client"

import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { ArrowLeft } from "lucide-react"

import { ClientForm } from "@/components/modules/clients/client-form"
import { NavLink } from "@/components/shared/nav-link"
import { useNavigation } from "@/components/providers/navigation-provider"
import { clientsApi } from "@/lib/api/clients"
import type { ClientFormInput } from "@/lib/schemas/clients"

export default function CrearClientePage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { startNavigation } = useNavigation()

  async function handleSubmit(values: ClientFormInput) {
    const location = {
      address: values.address,
      address_reference: values.address_reference || undefined,
      latitude: values.latitude,
      longitude: values.longitude,
    }

    if (values.client_type === "empresa") {
      await clientsApi.create({
        client_type: "empresa",
        email: values.email,
        phone: values.phone,
        landline: values.landline || undefined,
        location,
        consent_given: values.consent_given,
        empresa: {
          ruc: values.ruc,
          business_name: values.business_name,
          legal_rep_first_name: values.legal_rep_first_name,
          legal_rep_last_name: values.legal_rep_last_name,
          manager_first_name: values.manager_first_name,
          manager_last_name: values.manager_last_name,
        },
      })
    } else {
      await clientsApi.create({
        client_type: "persona_natural",
        email: values.email,
        phone: values.phone,
        landline: values.landline || undefined,
        location,
        consent_given: values.consent_given,
        persona_natural: {
          document_type: values.document_type,
          document_number: values.document_number,
          first_name: values.first_name,
          last_name: values.last_name,
          gender: values.gender,
          birth_date: values.birth_date,
        },
      })
    }

    await queryClient.invalidateQueries({ queryKey: ["clients"] })
    toast.success("Cliente creado correctamente")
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
        <h1 className="text-2xl font-semibold">Crear Cliente</h1>
        <p className="text-muted-foreground text-sm">
          Registra una empresa o persona natural como nuevo cliente.
        </p>
      </div>
      <ClientForm mode="create" onSubmit={handleSubmit} />
    </div>
  )
}
