"use client"

import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Loader2, OctagonXIcon, TriangleAlertIcon } from "lucide-react"
import { format, startOfToday } from "date-fns"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { DatePicker } from "@/components/shared/date-picker"
import { TimePicker } from "@/components/shared/time-picker"
import { ordersApi, type Order } from "@/lib/api/orders"
import { staffApi, type ShiftType } from "@/lib/api/staff"
import { ApiError } from "@/lib/api/errors"

type AssignStaffDialogProps = {
  order: Order
  open: boolean
  onOpenChange: (open: boolean) => void
}


const SHIFT_RANGES: { shift: ShiftType; label: string; startHour: number; endHour: number }[] = [
  { shift: "manana", label: "Mañana (08:00–14:00)", startHour: 8, endHour: 14 },
  { shift: "tarde", label: "Tarde (14:00–20:00)", startHour: 14, endHour: 20 },
  { shift: "noche", label: "Noche (20:00–08:00)", startHour: 20, endHour: 24 },
]

function shiftBucketFromTime(time: string): ShiftType {
  const hour = Number(time.split(":")[0] ?? 0)
  if (hour >= 8 && hour < 14) return "manana"
  if (hour >= 14 && hour < 20) return "tarde"
  return "noche"
}

export function AssignStaffDialog({
  order,
  open,
  onOpenChange,
}: AssignStaffDialogProps) {
  const queryClient = useQueryClient()
  const [staffId, setStaffId] = useState("")
  const [scheduledDate, setScheduledDate] = useState("")
  const [scheduledTime, setScheduledTime] = useState("09:00")
  const [price, setPrice] = useState<number>(order.total)
  const [formError, setFormError] = useState<string | null>(null)

  const { data: staffList } = useQuery({
    queryKey: ["staff-select-active"],
    queryFn: () => staffApi.list({ page: 1, page_size: 100, is_active: true }),
    enabled: open,
  })


  const { data: existingShifts } = useQuery({
    queryKey: ["staff-shifts-day", staffId, scheduledDate],
    queryFn: () => staffApi.listShifts(staffId, { date_from: scheduledDate, date_to: scheduledDate }),
    enabled: open && Boolean(staffId) && Boolean(scheduledDate),
  })

  const occupiedShifts = useMemo(
    () => new Set((existingShifts ?? []).map((s) => s.shift)),
    [existingShifts]
  )
  const selectedBucket = shiftBucketFromTime(scheduledTime)
  const hasConflict = occupiedShifts.has(selectedBucket)


  const now = new Date()
  const todayStr = format(now, "yyyy-MM-dd")
  const isScheduledToday = scheduledDate === todayStr
  const minTime = isScheduledToday ? format(now, "HH:mm") : undefined
  const isPast =
    Boolean(scheduledDate) &&
    Boolean(scheduledTime) &&
    new Date(`${scheduledDate}T${scheduledTime}`) <= now

  const mutation = useMutation({
    mutationFn: async () => {

      await ordersApi.addAppointment(order.id, {
        staff_id: staffId,
        scheduled_at: new Date(`${scheduledDate}T${scheduledTime}`).toISOString(),
        price,
        service_type_id: order.service_type_id ?? undefined,
      })
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["orders"] })
      await queryClient.invalidateQueries({ queryKey: ["order-detail", order.id] })
      toast.success("Personal asignado a la orden")
      onOpenChange(false)
      setStaffId("")
      setScheduledDate("")
      setScheduledTime("09:00")
      setFormError(null)
    },
    onError: (error) => {
      setFormError(
        error instanceof ApiError ? error.message : "No se pudo asignar el personal."
      )
    },
  })

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setFormError(null)
        onOpenChange(next)
      }}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            Asignar personal — Orden N.º {order.order_number}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Colaborador</label>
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
                {(staffList?.items ?? []).map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.first_name} {s.last_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Fecha de la cita</label>
              <DatePicker
                value={scheduledDate}
                onChange={setScheduledDate}
                fromYear={new Date().getFullYear()}
                toYear={new Date().getFullYear() + 1}
                minDate={startOfToday()}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Hora</label>
              <TimePicker
                value={scheduledTime}
                onChange={setScheduledTime}
                className="w-36"
                minTime={minTime}
              />
            </div>
          </div>
          {staffId && scheduledDate && occupiedShifts.size > 0 ? (
            <div className="space-y-1 rounded-md bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">
              <p className="flex items-center gap-2 font-medium">
                <TriangleAlertIcon className="size-4 shrink-0" />
                Turnos ya ocupados ese día
              </p>
              <ul className="list-disc pl-6">
                {SHIFT_RANGES.filter((r) => occupiedShifts.has(r.shift)).map((r) => (
                  <li key={r.shift}>{r.label}</li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Precio (S/)</label>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => {
                setPrice(e.target.value === "" ? 0 : e.target.valueAsNumber)
              }}
            />
          </div>
          {isPast ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-md bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400"
            >
              <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" />
              <span>La cita debe programarse en una fecha/hora futura.</span>
            </p>
          ) : null}
          {hasConflict ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              <OctagonXIcon className="mt-0.5 size-4 shrink-0" />
              <span>
                La hora elegida cae en el turno{" "}
                {SHIFT_RANGES.find((r) => r.shift === selectedBucket)?.label} — ese
                turno ya está ocupado para este colaborador. Elige otra hora u otro
                colaborador.
              </span>
            </p>
          ) : null}
          {formError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              <OctagonXIcon className="mt-0.5 size-4 shrink-0" />
              <span>{formError}</span>
            </p>
          ) : null}
        </div>
        <DialogFooter>
          <Button
            onClick={() => mutation.mutate()}
            disabled={
              !staffId ||
              !scheduledDate ||
              !scheduledTime ||
              hasConflict ||
              isPast ||
              mutation.isPending
            }
          >
            {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
            Asignar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
