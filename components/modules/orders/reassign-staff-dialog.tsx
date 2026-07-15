"use client"

import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Loader2, OctagonXIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ordersApi, type Appointment } from "@/lib/api/orders"
import { staffApi } from "@/lib/api/staff"
import { ApiError } from "@/lib/api/errors"

type ReassignStaffDialogProps = {
  appointment: Appointment | null
  orderId: string
  onClose: () => void
}

export function ReassignStaffDialog({
  appointment,
  orderId,
  onClose,
}: ReassignStaffDialogProps) {
  const queryClient = useQueryClient()
  const [staffId, setStaffId] = useState("")
  const [formError, setFormError] = useState<string | null>(null)

  const { data: staffList } = useQuery({
    queryKey: ["staff-select-active"],
    queryFn: () => staffApi.list({ page: 1, page_size: 100, is_active: true }),
    enabled: appointment !== null,
  })

  const mutation = useMutation({
    mutationFn: () =>
      ordersApi.updateAppointment(appointment!.id, { staff_id: staffId }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["order-detail", orderId] })
      await queryClient.invalidateQueries({ queryKey: ["orders"] })
      toast.success("Personal reasignado")
      setStaffId("")
      setFormError(null)
      onClose()
    },
    onError: (error) => {
      setFormError(
        error instanceof ApiError ? error.message : "No se pudo reasignar."
      )
    },
  })

  return (
    <Dialog
      open={appointment !== null}
      onOpenChange={(open) => {
        if (!open) {
          setFormError(null)
          onClose()
        }
      }}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Reasignar personal</DialogTitle>
        </DialogHeader>
        <p className="text-muted-foreground text-sm">
          Cita actualmente asignada a{" "}
          <strong className="text-foreground">{appointment?.staff_name}</strong>. La
          jornada en su calendario se moverá al nuevo colaborador automáticamente.
        </p>
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Nuevo colaborador</label>
          <Select
            items={Object.fromEntries(
              (staffList?.items ?? []).map((s) => [
                s.id,
                `${s.first_name} ${s.last_name}`,
              ])
            )}
            value={staffId}
            onValueChange={(v) => {
              setStaffId(v as string)
              setFormError(null)
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecciona un colaborador" />
            </SelectTrigger>
            <SelectContent>
              {(staffList?.items ?? [])
                .filter((s) => s.id !== appointment?.staff_id)
                .map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.first_name} {s.last_name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
        {formError ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            <OctagonXIcon className="mt-0.5 size-4 shrink-0" />
            <span>{formError}</span>
          </p>
        ) : null}
        <DialogFooter>
          <Button
            onClick={() => mutation.mutate()}
            disabled={!staffId || mutation.isPending}
          >
            {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
            Reasignar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
