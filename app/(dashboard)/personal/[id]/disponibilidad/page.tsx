"use client"

import { use, useMemo, useState } from "react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { AlertTriangle, ArrowLeft, Loader2, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { NavLink } from "@/components/shared/nav-link"
import { ShiftCalendar } from "@/components/modules/staff/shift-calendar"
import { SHIFT_LABEL, ShiftLegend } from "@/components/modules/staff/shift-legend"
import { ApiError } from "@/lib/api/errors"
import { clientsApi } from "@/lib/api/clients"
import { holidaysApi } from "@/lib/api/holidays"
import { staffApi } from "@/lib/api/staff"
import {
  availabilityFormSchema,
  shiftFormSchema,
  type AvailabilityFormInput,
  type ShiftFormInput,
} from "@/lib/schemas/staff"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

function AvailabilityDialog({
  staffId,
  date,
  onOpenChange,
  existing,
}: {
  staffId: string
  date: Date | null
  onOpenChange: (open: boolean) => void
  existing?: { id: string; shift: string }
}) {
  const queryClient = useQueryClient()
  const dateStr = date ? format(date, "yyyy-MM-dd") : ""

  const form = useForm<AvailabilityFormInput>({
    resolver: zodResolver(availabilityFormSchema),
    values: { date: dateStr, shift: (existing?.shift as never) ?? "manana" },
  })

  const saveMutation = useMutation({
    mutationFn: (values: AvailabilityFormInput) =>
      staffApi.setAvailability(staffId, values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["staff-availability", staffId] })
      toast.success("Disponibilidad guardada")
      onOpenChange(false)
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo guardar."
      )
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => staffApi.deleteAvailability(staffId, existing!.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["staff-availability", staffId] })
      toast.success("Disponibilidad eliminada")
      onOpenChange(false)
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo eliminar."
      )
    },
  })

  return (
    <Dialog open={date !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {date
              ? format(date, "EEEE d 'de' MMMM", { locale: es })
              : "Disponibilidad"}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="shift"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Turno</FormLabel>
                  <Select
                    items={SHIFT_LABEL}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(SHIFT_LABEL).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="items-center sm:justify-between">
              {existing ? (
                <Button
                  type="button"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => deleteMutation.mutate()}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Trash2 className="size-4" />
                  )}
                  Eliminar
                </Button>
              ) : (
                <span />
              )}
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? <Loader2 className="animate-spin" /> : null}
                Guardar
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

function JornadaDialog({
  staffId,
  date,
  onOpenChange,
  existing,
  isUnavailable,
}: {
  staffId: string
  date: Date | null
  onOpenChange: (open: boolean) => void
  existing?: { id: string; client_id: string; shift: string }
  isUnavailable?: boolean
}) {
  const queryClient = useQueryClient()
  const dateStr = date ? format(date, "yyyy-MM-dd") : ""

  const { data: clients } = useQuery({
    queryKey: ["clients-select"],
    queryFn: () => clientsApi.list({ page: 1, page_size: 100 }),
    enabled: date !== null,
  })

  const form = useForm<ShiftFormInput>({
    resolver: zodResolver(shiftFormSchema),
    values: {
      date: dateStr,
      client_id: existing?.client_id ?? "",
      shift: (existing?.shift as never) ?? "manana_tarde",
    },
  })

  const saveMutation = useMutation({
    mutationFn: (values: ShiftFormInput) => staffApi.createShift(staffId, values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["staff-shifts", staffId] })
      toast.success("Jornada guardada")
      onOpenChange(false)
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo guardar la jornada."
      )
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => staffApi.deleteShift(staffId, existing!.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["staff-shifts", staffId] })
      toast.success("Jornada eliminada")
      onOpenChange(false)
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo eliminar."
      )
    },
  })

  const blocked = isUnavailable && !existing

  return (
    <Dialog open={date !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {date
              ? format(date, "EEEE d 'de' MMMM", { locale: es })
              : "Jornada"}
          </DialogTitle>
        </DialogHeader>
        {blocked ? (
          <div className="bg-destructive/10 text-destructive flex items-start gap-2 rounded-md px-3 py-2 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <p>
              El colaborador marcó este día como <strong>no disponible</strong>{" "}
              en Horarios. No se puede asignar una jornada.
            </p>
          </div>
        ) : null}
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}
            className="space-y-4"
          >
            <fieldset disabled={blocked} className="space-y-4">
            <FormField
              control={form.control}
              name="client_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cliente</FormLabel>
                  <Select
                    items={Object.fromEntries(
                      (clients?.items ?? []).map((c) => [c.id, c.display_name])
                    )}
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={blocked}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecciona un cliente" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {(clients?.items ?? []).map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.display_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="shift"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Turno</FormLabel>
                  <Select
                    items={SHIFT_LABEL}
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={blocked}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(SHIFT_LABEL).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            </fieldset>
            <DialogFooter className="items-center sm:justify-between">
              {existing ? (
                <Button
                  type="button"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => deleteMutation.mutate()}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Trash2 className="size-4" />
                  )}
                  Eliminar
                </Button>
              ) : (
                <span />
              )}
              <Button type="submit" disabled={saveMutation.isPending || blocked}>
                {saveMutation.isPending ? <Loader2 className="animate-spin" /> : null}
                Guardar
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default function DisponibilidadPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const { canEdit } = useModulePermissions("personal")
  const now = new Date()

  const [horariosMonth, setHorariosMonth] = useState(
    new Date(now.getFullYear(), now.getMonth(), 1)
  )
  const [jornadasMonth, setJornadasMonth] = useState(
    new Date(now.getFullYear(), now.getMonth(), 1)
  )
  const [availabilityDate, setAvailabilityDate] = useState<Date | null>(null)
  const [jornadaDate, setJornadaDate] = useState<Date | null>(null)

  const { data: staff } = useQuery({
    queryKey: ["staff-detail", id],
    queryFn: () => staffApi.get(id),
  })

  const {
    data: availability,
    isFetching: isFetchingAvailability,
    refetch: refetchAvailability,
  } = useQuery({
    queryKey: [
      "staff-availability",
      id,
      horariosMonth.getFullYear(),
      horariosMonth.getMonth() + 1,
    ],
    queryFn: () =>
      staffApi.listAvailability(
        id,
        horariosMonth.getFullYear(),
        horariosMonth.getMonth() + 1
      ),
  })

  const { data: shifts, refetch: refetchShifts } = useQuery({
    queryKey: ["staff-shifts", id],
    queryFn: () => staffApi.listShifts(id),
  })

  const { data: jornadasMonthAvailability } = useQuery({
    queryKey: [
      "staff-availability",
      id,
      jornadasMonth.getFullYear(),
      jornadasMonth.getMonth() + 1,
    ],
    queryFn: () =>
      staffApi.listAvailability(
        id,
        jornadasMonth.getFullYear(),
        jornadasMonth.getMonth() + 1
      ),
  })

  const { data: clients } = useQuery({
    queryKey: ["clients-select"],
    queryFn: () => clientsApi.list({ page: 1, page_size: 100 }),
  })

  const { data: horariosYearHolidays } = useQuery({
    queryKey: ["holidays", horariosMonth.getFullYear()],
    queryFn: () => holidaysApi.list(horariosMonth.getFullYear()),
  })
  const { data: jornadasYearHolidays } = useQuery({
    queryKey: ["holidays", jornadasMonth.getFullYear()],
    queryFn: () => holidaysApi.list(jornadasMonth.getFullYear()),
  })
  const horariosHolidayByDate = useMemo(
    () => new Map((horariosYearHolidays ?? []).map((h) => [h.date, h.name])),
    [horariosYearHolidays]
  )
  const jornadasHolidayByDate = useMemo(
    () => new Map((jornadasYearHolidays ?? []).map((h) => [h.date, h.name])),
    [jornadasYearHolidays]
  )

  const clientNameById = useMemo(
    () => new Map((clients?.items ?? []).map((c) => [c.id, c.display_name])),
    [clients]
  )

  const shiftsInMonth = useMemo(
    () =>
      (shifts ?? [])
        .filter((s) => {
          const d = new Date(s.date + "T00:00:00")
          return (
            d.getFullYear() === jornadasMonth.getFullYear() &&
            d.getMonth() === jornadasMonth.getMonth()
          )
        })
        .map((s) => ({
          date: s.date,
          shift: s.shift,
          detail: clientNameById.get(s.client_id) ?? s.client_id,
        })),
    [shifts, jornadasMonth, clientNameById]
  )

  const existingAvailability = availabilityDate
    ? availability?.find(
        (a) => a.date === format(availabilityDate, "yyyy-MM-dd")
      )
    : undefined

  const existingShift = jornadaDate
    ? shifts?.find((s) => s.date === format(jornadaDate, "yyyy-MM-dd"))
    : undefined

  const jornadaDateIsUnavailable = jornadaDate
    ? jornadasMonthAvailability?.some(
        (a) =>
          a.date === format(jornadaDate, "yyyy-MM-dd") &&
          a.shift === "no_disponible"
      )
    : false

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <NavLink
        href={`/personal/${id}`}
        className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" />
        Volver al colaborador
      </NavLink>

      <div>
        <p className="text-muted-foreground text-sm">Disponibilidad del Personal</p>
        <div className="mt-1 flex items-center gap-3">
          <div className="bg-primary text-primary-foreground flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
            {staff ? `${staff.first_name[0]}${staff.last_name[0]}` : "—"}
          </div>
          <div>
            <h1 className="text-xl leading-tight font-semibold sm:text-2xl">
              {staff ? `${staff.first_name} ${staff.last_name}` : "Cargando…"}
            </h1>
            {staff ? (
              <Badge variant="outline" className="mt-0.5">
                {staff.profession === "enfermera" ? "Enfermera" : "Técnico"}
              </Badge>
            ) : null}
          </div>
        </div>
      </div>

      <ShiftLegend />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <ShiftCalendar
            title="Horarios"
            month={horariosMonth}
            onMonthChange={setHorariosMonth}
            entries={availability ?? []}
            onDayClick={(date) => canEdit && setAvailabilityDate(date)}
            onRefresh={() => refetchAvailability()}
            refreshLabel="Actualizar horarios"
            isLoading={isFetchingAvailability}
            holidayByDate={horariosHolidayByDate}
          />
          <p className="text-muted-foreground text-xs">
            Disponibilidad declarada por el colaborador.
            {canEdit ? " Haz clic en un día para registrarla o editarla." : ""}
          </p>
        </div>

        <div className="space-y-2">
          <ShiftCalendar
            title="Jornadas"
            month={jornadasMonth}
            onMonthChange={setJornadasMonth}
            entries={shiftsInMonth}
            onDayClick={(date) => canEdit && setJornadaDate(date)}
            onRefresh={() => refetchShifts()}
            refreshLabel="Actualizar jornadas"
            holidayByDate={jornadasHolidayByDate}
          />
          <p className="text-muted-foreground text-xs">
            Jornadas asignadas por el backoffice a un cliente.
            {canEdit ? " Haz clic en un día para asignar o editar." : ""}
          </p>
        </div>
      </div>

      <AvailabilityDialog
        staffId={id}
        date={availabilityDate}
        onOpenChange={(open) => !open && setAvailabilityDate(null)}
        existing={existingAvailability}
      />
      <JornadaDialog
        staffId={id}
        date={jornadaDate}
        onOpenChange={(open) => !open && setJornadaDate(null)}
        existing={existingShift}
        isUnavailable={jornadaDateIsUnavailable}
      />
    </div>
  )
}
