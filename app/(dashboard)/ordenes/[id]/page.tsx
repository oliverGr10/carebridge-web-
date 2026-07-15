"use client"

import { use, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  ArrowLeft,
  Clock,
  MapPin,
  Receipt,
  Stethoscope,
  User,
  UserPen,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { NavLink } from "@/components/shared/nav-link"
import {
  ORDER_STATUS_LABEL,
  OrderStatusBadge,
  isTerminalStatus,
} from "@/components/modules/orders/order-status"
import { OrderRowActions } from "@/components/modules/orders/order-row-actions"
import { ReassignStaffDialog } from "@/components/modules/orders/reassign-staff-dialog"
import { ordersApi, type Appointment } from "@/lib/api/orders"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

const LEVEL_LABEL: Record<string, string> = {
  nivel_1: "Nivel 1",
  nivel_2: "Nivel 2",
  nivel_3: "Nivel 3",
}

const VOUCHER_LABEL: Record<string, string> = {
  boleta: "Boleta",
  factura: "Factura",
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="text-sm font-medium">{value ?? "—"}</p>
    </div>
  )
}

export default function OrdenDetallePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const [reassigning, setReassigning] = useState<Appointment | null>(null)
  const { canEdit } = useModulePermissions("ordenes_servicio")

  const { data: order, isLoading } = useQuery({
    queryKey: ["order-detail", id],
    queryFn: () => ordersApi.get(id),
  })

  if (isLoading || !order) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <NavLink
        href="/ordenes"
        className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" />
        Volver a Órdenes de Servicio
      </NavLink>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Orden N.º {order.order_number}</h1>
          <div className="mt-1 flex items-center gap-2">
            <OrderStatusBadge status={order.status} />
            <Badge variant="outline">
              {order.origin === "backoffice"
                ? "Backoffice"
                : order.origin === "app"
                  ? "App"
                  : "Web"}
            </Badge>
          </div>
        </div>
        <OrderRowActions order={order} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="size-4" />
            Cliente y paciente
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <Field label="Cliente" value={order.client_name} />
          <Field label="Paciente" value={order.patient_name} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Stethoscope className="size-4" />
            Servicio
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <Field label="Servicio" value={order.service_name} />
          <Field label="Tipo de servicio" value={order.service_type_name} />
          <Field
            label="Nivel"
            value={order.level ? LEVEL_LABEL[order.level] : null}
          />
          <Field
            label="Comprobante"
            value={order.voucher_type ? VOUCHER_LABEL[order.voucher_type] : null}
          />
          <Field label="Total" value={`S/ ${order.total.toFixed(2)}`} />
          {order.substance_name ? (
            <Field label="Sustancia a administrar" value={order.substance_name} />
          ) : null}
          {order.frequency ? (
            <Field label="Frecuencia" value={order.frequency} />
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="size-4" />
            Dirección
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <p className="text-muted-foreground text-xs">Dirección</p>
            <p className="text-sm font-medium">
              {order.address}
              {order.address_reference ? ` (${order.address_reference})` : ""}
            </p>
          </div>
          {order.notes ? <Field label="Notas" value={order.notes} /> : null}
          {order.status === "cancelado" && order.cancelled_reason ? (
            <Field label="Motivo de cancelación" value={order.cancelled_reason} />
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="size-4" />
            Citas ({order.appointments.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {order.appointments.length === 0 ? (
            <p className="text-muted-foreground text-sm">Sin citas registradas.</p>
          ) : (
            order.appointments.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-md border px-3 py-2"
              >
                <div>
                  <p className="text-sm font-medium">{a.staff_name}</p>
                  <p className="text-muted-foreground text-xs">
                    {new Date(a.scheduled_at).toLocaleString("es-PE")} · S/{" "}
                    {a.price.toFixed(2)}
                  </p>
                  {a.check_in_at || a.check_out_at ? (
                    <p className="text-muted-foreground text-xs">
                      {a.check_in_at
                        ? `Entrada ${new Date(a.check_in_at).toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" })}`
                        : null}
                      {a.check_in_at && a.check_out_at ? " · " : null}
                      {a.check_out_at
                        ? `Salida ${new Date(a.check_out_at).toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" })}`
                        : null}
                    </p>
                  ) : null}
                  {a.rating !== null ? (
                    <p className="mt-0.5 flex items-center gap-1 text-xs">
                      <span className="text-amber-500">
                        {"★".repeat(a.rating)}
                        <span className="text-muted-foreground/40">
                          {"★".repeat(5 - a.rating)}
                        </span>
                      </span>
                      {a.rating_comment ? (
                        <span className="text-muted-foreground truncate">
                          — {a.rating_comment}
                        </span>
                      ) : null}
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{a.status}</Badge>
                  {canEdit &&
                  !isTerminalStatus(order.status) &&
                  a.status !== "completado" &&
                  a.status !== "cancelado" ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5"
                      onClick={() => setReassigning(a)}
                    >
                      <UserPen className="size-3.5" />
                      Reasignar
                    </Button>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="size-4" />
            Historial de estados
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {order.status_history.map((h, i) => (
              <div key={i} className="flex items-start gap-3 text-sm">
                <div className="bg-primary mt-1.5 size-1.5 shrink-0 rounded-full" />
                <div>
                  <p>
                    {h.previous_status
                      ? `${ORDER_STATUS_LABEL[h.previous_status]} → ${ORDER_STATUS_LABEL[h.new_status]}`
                      : `Creada como ${ORDER_STATUS_LABEL[h.new_status]}`}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {new Date(h.created_at).toLocaleString("es-PE")}
                    {h.reason ? ` — ${h.reason}` : ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <ReassignStaffDialog
        appointment={reassigning}
        orderId={id}
        onClose={() => setReassigning(null)}
      />
    </div>
  )
}
