"use client"

import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  Ban,
  Eye,
  Loader2,
  MoreHorizontal,
  RefreshCcw,
  UserPlus,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { NavLink } from "@/components/shared/nav-link"
import { AssignStaffDialog } from "@/components/modules/orders/assign-staff-dialog"
import { ordersApi, type Order, type OrderStatus } from "@/lib/api/orders"
import { ApiError } from "@/lib/api/errors"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"
import {
  ORDER_STATUS_LABEL,
  ORDER_STATUS_TRANSITIONS,
  isTerminalStatus,
} from "@/components/modules/orders/order-status"

export function OrderRowActions({ order }: { order: Order }) {
  const queryClient = useQueryClient()
  const [statusOpen, setStatusOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [assignOpen, setAssignOpen] = useState(false)
  const [newStatus, setNewStatus] = useState<OrderStatus | "">("")
  const [statusReason, setStatusReason] = useState("")
  const [cancelReason, setCancelReason] = useState("")

  const { canEdit } = useModulePermissions("ordenes_servicio")
  const options = canEdit ? ORDER_STATUS_TRANSITIONS[order.status] : []
  const canCancel = canEdit && !isTerminalStatus(order.status)

  const statusMutation = useMutation({
    mutationFn: () =>
      ordersApi.changeStatus(order.id, {
        new_status: newStatus as OrderStatus,
        reason: statusReason || undefined,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["orders"] })
      await queryClient.invalidateQueries({ queryKey: ["order-detail", order.id] })
      toast.success("Estado actualizado")
      setStatusOpen(false)
      setNewStatus("")
      setStatusReason("")
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo cambiar el estado."
      )
    },
  })

  const cancelMutation = useMutation({
    mutationFn: () =>
      ordersApi.changeStatus(order.id, {
        new_status: "cancelado",
        reason: cancelReason || undefined,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["orders"] })
      await queryClient.invalidateQueries({ queryKey: ["order-detail", order.id] })
      toast.success("Orden cancelada")
      setCancelOpen(false)
      setCancelReason("")
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo cancelar la orden."
      )
    },
  })

  return (
    <AlertDialog open={cancelOpen} onOpenChange={setCancelOpen}>
      <Dialog open={statusOpen} onOpenChange={setStatusOpen}>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
            <MoreHorizontal className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem render={<NavLink href={`/ordenes/${order.id}`} />}>
              <Eye />
              Ver detalle
            </DropdownMenuItem>
            {canCancel ? (
              <DropdownMenuItem onClick={() => setAssignOpen(true)}>
                <UserPlus />
                Asignar personal
              </DropdownMenuItem>
            ) : null}
            {options.length > 0 ? (
              <DropdownMenuItem onClick={() => setStatusOpen(true)}>
                <RefreshCcw />
                Cambiar estado
              </DropdownMenuItem>
            ) : null}
            {canCancel ? (
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setCancelOpen(true)}
              >
                <Ban />
                Cancelar
              </DropdownMenuItem>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>

        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Cambiar estado — Orden N.º {order.order_number}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Nuevo estado</label>
              <Select
                items={Object.fromEntries(
                  options.map((s) => [s, ORDER_STATUS_LABEL[s]])
                )}
                value={newStatus}
                onValueChange={(v) => setNewStatus(v as OrderStatus)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecciona un estado" />
                </SelectTrigger>
                <SelectContent>
                  {options.map((s) => (
                    <SelectItem key={s} value={s}>
                      {ORDER_STATUS_LABEL[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Motivo (opcional)</label>
              <Textarea
                rows={2}
                value={statusReason}
                onChange={(e) => setStatusReason(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={() => statusMutation.mutate()}
              disabled={!newStatus || statusMutation.isPending}
            >
              {statusMutation.isPending ? <Loader2 className="animate-spin" /> : null}
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            ¿Cancelar la orden N.º {order.order_number}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción no se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <Textarea
          placeholder="Motivo (opcional)"
          rows={2}
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Volver</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault()
              cancelMutation.mutate()
            }}
            disabled={cancelMutation.isPending}
          >
            {cancelMutation.isPending ? <Loader2 className="animate-spin" /> : null}
            Cancelar orden
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
      <AssignStaffDialog
        order={order}
        open={assignOpen}
        onOpenChange={setAssignOpen}
      />
    </AlertDialog>
  )
}
