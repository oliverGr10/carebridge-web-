"use client"

import { ArrowLeft } from "lucide-react"

import { CreateOrderForm } from "@/components/modules/orders/create-order-form"
import { NavLink } from "@/components/shared/nav-link"

export default function NuevaOrdenPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <NavLink
        href="/ordenes"
        className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" />
        Volver a Órdenes
      </NavLink>
      <div>
        <h1 className="text-2xl font-semibold">Crear Orden</h1>
        <p className="text-muted-foreground text-sm">
          Pantalla puente para registrar manualmente una orden de un cliente que no
          usa la app (la orden inicia en estado "pendiente").
        </p>
      </div>
      <CreateOrderForm />
    </div>
  )
}
