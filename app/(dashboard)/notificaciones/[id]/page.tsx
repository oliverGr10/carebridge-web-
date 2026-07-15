"use client"

import { use } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  Circle,
  ClipboardList,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/shared/empty-state"
import { NavLink } from "@/components/shared/nav-link"
import { OrderStatusBadge } from "@/components/modules/orders/order-status"
import { notificationsApi } from "@/lib/api/notifications"
import { clientsApi } from "@/lib/api/clients"
import { ordersApi } from "@/lib/api/orders"
import { staffApi } from "@/lib/api/staff"
import {
  NotificationTypeBadge,
  NotificationChannelBadge,
} from "@/components/modules/notifications/notification-type"

export default function NotificacionDetallePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)

  const { data: notification, isLoading } = useQuery({
    queryKey: ["notification-detail", id],
    queryFn: async () => {
      // No hay GET /notifications/{id} — buscamos en el listado paginado.
      const res = await notificationsApi.list({ page: 1, page_size: 100 })
      return res.items.find((n) => n.id === id) ?? null
    },
  })

  const { data: recipients, isLoading: isLoadingRecipients } = useQuery({
    queryKey: ["notification-recipients", id],
    queryFn: () => notificationsApi.listRecipients(id),
  })

  const relatedOrderId = notification?.related_order_id
  const { data: relatedOrder } = useQuery({
    queryKey: ["order-detail", relatedOrderId],
    queryFn: () => ordersApi.get(relatedOrderId!),
    enabled: !!relatedOrderId,
  })

  const { data: staffList } = useQuery({
    queryKey: ["staff-select"],
    queryFn: () => staffApi.list({ page: 1, page_size: 100 }),
  })
  const { data: clientsList } = useQuery({
    queryKey: ["clients-select"],
    queryFn: () => clientsApi.list({ page: 1, page_size: 100 }),
  })

  const staffNameById = new Map(
    (staffList?.items ?? []).map((s) => [s.id, `${s.first_name} ${s.last_name}`])
  )
  const clientNameById = new Map(
    (clientsList?.items ?? []).map((c) => [c.id, c.display_name])
  )

  if (isLoading || !notification) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <NavLink
        href="/notificaciones"
        className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" />
        Volver a Notificaciones
      </NavLink>

      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <Bell className="size-4.5" />
          </span>
          {notification.title}
        </h1>
        <div className="mt-1 flex items-center gap-2">
          <NotificationChannelBadge type={notification.type} origin={notification.origin} />
          <NotificationTypeBadge
            type={notification.type}
            audience={notification.audience}
          />
          <span className="text-muted-foreground text-xs">
            {new Date(notification.created_at).toLocaleString("es-PE")}
          </span>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Mensaje</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm whitespace-pre-wrap">{notification.message}</p>
        </CardContent>
      </Card>

      {relatedOrderId ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="size-4" />
              Orden relacionada
            </CardTitle>
          </CardHeader>
          <CardContent>
            {relatedOrder ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">
                    Orden N.º {relatedOrder.order_number} — {relatedOrder.client_name}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    Paciente: {relatedOrder.patient_name}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <OrderStatusBadge status={relatedOrder.status} />
                  <Button
                    variant="outline"
                    size="sm"
                    render={<NavLink href={`/ordenes/${relatedOrderId}`} />}
                    nativeButton={false}
                  >
                    Ver orden
                  </Button>
                </div>
              </div>
            ) : (
              <Skeleton className="h-10 w-full" />
            )}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>
            Destinatarios ({notification.recipients_count})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoadingRecipients ? (
            <Skeleton className="h-32 w-full" />
          ) : !recipients || recipients.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="Sin destinatarios"
              description="Esta notificación no tiene destinatarios registrados."
            />
          ) : (
            <div className="divide-y">
              {recipients.map((r) => {
                const name = r.staff_id
                  ? (staffNameById.get(r.staff_id) ?? "Personal")
                  : r.client_id
                    ? (clientNameById.get(r.client_id) ?? "Cliente")
                    : "—"
                return (
                  <div
                    key={r.id}
                    className="flex items-center justify-between py-2 text-sm"
                  >
                    <span>{name}</span>
                    <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                      {r.is_read ? (
                        <>
                          <CheckCircle2 className="size-3.5 text-emerald-500" />
                          Leída{" "}
                          {r.read_at
                            ? new Date(r.read_at).toLocaleString("es-PE")
                            : ""}
                        </>
                      ) : (
                        <>
                          <Circle className="size-3.5" />
                          Sin leer
                        </>
                      )}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
