import { Badge } from "@/components/ui/badge"
import { statusBadgeClass, type SemanticStatus } from "@/components/shared/status-badge"
import type { OrderStatus } from "@/lib/api/orders"

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pendiente: "Pendiente",
  pendiente_asignar_manualmente: "Pendiente (asignar manual)",
  asignado: "Asignado",
  completado: "Completado",
  cancelado: "Cancelado",
  rechazado: "Rechazado",
}

const ORDER_SEMANTIC_STATUS: Record<OrderStatus, SemanticStatus> = {
  pendiente: "pending",
  pendiente_asignar_manualmente: "pending",
  asignado: "approved",
  completado: "completed",
  cancelado: "neutral",
  rechazado: "error",
}


export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pendiente: ["asignado", "pendiente_asignar_manualmente", "rechazado"],
  pendiente_asignar_manualmente: ["asignado"],
  asignado: ["completado"],
  completado: [],
  cancelado: [],
  rechazado: [],
}

export function isTerminalStatus(status: OrderStatus) {
  return status === "completado" || status === "cancelado" || status === "rechazado"
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge className={statusBadgeClass(ORDER_SEMANTIC_STATUS[status])}>
      {ORDER_STATUS_LABEL[status]}
    </Badge>
  )
}
