"use client"

import { use, useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  ArrowLeft,
  Calculator,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Landmark,
  Loader2,
  Search,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { MaskedField } from "@/components/shared/masked-field"
import { NavLink } from "@/components/shared/nav-link"
import { SHIFT_LABEL } from "@/components/modules/staff/shift-legend"
import { ApiError } from "@/lib/api/errors"
import { clientsApi } from "@/lib/api/clients"
import { holidaysApi } from "@/lib/api/holidays"
import { payrollApi } from "@/lib/api/payroll"
import { staffApi, type Shift } from "@/lib/api/staff"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

const MONTH_LABEL: Record<number, string> = {
  1: "Enero",
  2: "Febrero",
  3: "Marzo",
  4: "Abril",
  5: "Mayo",
  6: "Junio",
  7: "Julio",
  8: "Agosto",
  9: "Septiembre",
  10: "Octubre",
  11: "Noviembre",
  12: "Diciembre",
}

const DOCUMENT_TYPE_LABEL: Record<string, string> = {
  dni: "DNI",
  ce: "CE",
  pasaporte: "Pasaporte",
}

function money(n: number) {
  return `S/ ${n.toFixed(2)}`
}

type ConceptRow = {
  key: string
  label: string
  count: number
  income: number | null
  deduction: number | null
  detail?: Shift[]
  note?: string
}

function ConceptDetailDialog({
  concept,
  clientNameById,
  onClose,
}: {
  concept: ConceptRow | null
  clientNameById: Map<string, string>
  onClose: () => void
}) {
  return (
    <Dialog open={concept !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Detalle — {concept?.label}</DialogTitle>
        </DialogHeader>
        {concept?.detail && concept.detail.length > 0 ? (
          <div className="max-h-80 divide-y overflow-y-auto">
            {concept.detail.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <p className="font-medium">
                    {new Date(s.date + "T00:00:00").toLocaleDateString("es-PE", {
                      weekday: "long",
                      day: "2-digit",
                      month: "long",
                    })}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {clientNameById.get(s.client_id) ?? "—"}
                  </p>
                </div>
                <Badge variant="outline">{SHIFT_LABEL[s.shift]}</Badge>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">
            {concept?.note ?? "Sin detalle disponible para este concepto."}
          </p>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default function PlanillaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const queryClient = useQueryClient()
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [extraShifts, setExtraShifts] = useState<number | null>(null)
  const [discountShifts, setDiscountShifts] = useState<number | null>(null)
  const [notes, setNotes] = useState<string | null>(null)
  const [openConcept, setOpenConcept] = useState<ConceptRow | null>(null)

  function prevMonth() {
    if (month === 1) {
      setMonth(12)
      setYear((y) => y - 1)
    } else {
      setMonth((m) => m - 1)
    }
  }
  function nextMonth() {
    if (month === 12) {
      setMonth(1)
      setYear((y) => y + 1)
    } else {
      setMonth((m) => m + 1)
    }
  }

  const { canEdit } = useModulePermissions("personal")

  const { data: staff } = useQuery({
    queryKey: ["staff-detail", id],
    queryFn: () => staffApi.get(id),
  })

  const { data: entry, isLoading } = useQuery({
    queryKey: ["staff-payroll", id, year, month],
    queryFn: () => payrollApi.getStaffEntry(id, year, month),
  })

  const { data: shifts } = useQuery({
    queryKey: ["staff-shifts", id],
    queryFn: () => staffApi.listShifts(id),
  })

  const { data: holidays } = useQuery({
    queryKey: ["holidays", year],
    queryFn: () => holidaysApi.list(year),
  })

  const { data: clients } = useQuery({
    queryKey: ["clients-select"],
    queryFn: () => clientsApi.list({ page: 1, page_size: 100 }),
  })

  const clientNameById = useMemo(
    () => new Map((clients?.items ?? []).map((c) => [c.id, c.display_name])),
    [clients]
  )

  const concepts: ConceptRow[] = useMemo(() => {
    if (!entry) return []
    const shiftRate = staff?.current_rate?.shift_rate ?? 0

    // Fechas para el detalle por concepto (los montos vienen del backend).
    const monthPrefix = `${year}-${String(month).padStart(2, "0")}-`
    const monthShifts = (shifts ?? []).filter(
      (s) => s.date.startsWith(monthPrefix) && s.shift !== "no_disponible"
    )
    const holidayDates = new Set(
      (holidays ?? []).filter((h) => h.is_active).map((h) => h.date)
    )
    const holidayShifts = monthShifts.filter((s) => holidayDates.has(s.date))
    const sundayShifts = monthShifts.filter(
      (s) =>
        !holidayDates.has(s.date) &&
        new Date(s.date + "T00:00:00").getDay() === 0
    )
    const regularShifts = monthShifts.filter(
      (s) =>
        !holidayDates.has(s.date) &&
        new Date(s.date + "T00:00:00").getDay() !== 0
    )

    return [
      {
        key: "jornadas",
        label: "Jornadas",
        count: entry.total_shifts - entry.sunday_shifts - entry.holiday_shifts,
        income: entry.regular_amount,
        deduction: null,
        detail: regularShifts,
      },
      {
        key: "domingos",
        label: "Jornadas días domingos",
        count: entry.sunday_shifts,
        income: entry.sunday_amount,
        deduction: null,
        detail: sundayShifts,
      },
      {
        key: "feriados",
        label: "Jornadas días feriados",
        count: entry.holiday_shifts,
        income: entry.holiday_amount,
        deduction: null,
        detail: holidayShifts,
      },
      {
        key: "procedimientos",
        label: "Procedimientos",
        count: entry.procedures_count,
        income: entry.procedures_amount,
        deduction: null,
        note: "Procedimientos completados en citas del mes, con su tarifa individual (o precio de catálogo).",
      },
      {
        key: "extras",
        label: "Jornadas extras",
        count: entry.extra_shifts,
        income: entry.extra_shifts * shiftRate,
        deduction: null,
        note: "Ajuste manual registrado en esta planilla (ver sección Ajustes).",
      },
      {
        key: "descuentos",
        label: "Jornadas descuentos",
        count: entry.discount_shifts,
        income: null,
        deduction: entry.deductions,
        note: "Ajuste manual registrado en esta planilla (ver sección Ajustes).",
      },
    ]
  }, [entry, staff, shifts, holidays, year, month])

  const calculateMutation = useMutation({
    mutationFn: () => payrollApi.calculateStaffEntry(id, year, month),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["staff-payroll", id, year, month],
      })
      toast.success("Planilla calculada y guardada")
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo calcular la planilla."
      )
    },
  })

  const updateMutation = useMutation({
    mutationFn: () =>
      payrollApi.updateEntry(entry!.id!, {
        extra_shifts: extraShifts ?? entry!.extra_shifts,
        discount_shifts: discountShifts ?? entry!.discount_shifts,
        notes: notes ?? entry!.notes ?? undefined,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["staff-payroll", id, year, month],
      })
      toast.success("Planilla actualizada")
      setExtraShifts(null)
      setDiscountShifts(null)
      setNotes(null)
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo actualizar la planilla."
      )
    },
  })

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <NavLink
        href={`/personal/${id}`}
        className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" />
        Volver al colaborador
      </NavLink>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="bg-primary text-primary-foreground flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
            {staff ? `${staff.first_name[0]}${staff.last_name[0]}` : "—"}
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Planilla del Personal</p>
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
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon-sm" onClick={prevMonth}>
            <ChevronLeft className="size-4" />
          </Button>
          <p className="w-36 text-center text-sm font-medium">
            {MONTH_LABEL[month]} de {year}
          </p>
          <Button variant="outline" size="icon-sm" onClick={nextMonth}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Landmark className="size-4" />
            Datos del personal
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-muted-foreground text-xs">Número de documento</p>
            <p className="text-sm font-medium">
              {staff
                ? `${DOCUMENT_TYPE_LABEL[staff.document_type]}: ${staff.document_number}`
                : "—"}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Banco de su cuenta sueldo</p>
            <p className="text-sm font-medium">
              {staff?.bank_account?.bank_name ?? "Sin cuenta registrada"}
            </p>
          </div>
          {staff?.bank_account ? (
            <>
              <MaskedField
                label="Número de cuenta sueldo"
                last4={staff.bank_account.account_last4}
              />
              <MaskedField
                label="Cuenta interbancaria (CCI)"
                last4={staff.bank_account.cci_last4}
              />
            </>
          ) : null}
        </CardContent>
      </Card>

      {isLoading || !entry ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="flex flex-wrap items-center gap-2">
                <FileSpreadsheet className="size-4" />
                Conceptos — {MONTH_LABEL[month]} {year}
                {entry.period.is_closed ? (
                  <Badge variant="secondary">Período cerrado</Badge>
                ) : entry.id === null ? (
                  <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    Vista previa — no guardada
                  </Badge>
                ) : null}
              </CardTitle>
              {canEdit && !entry.period.is_closed ? (
                <Button
                  variant={entry.id === null ? "default" : "outline"}
                  size="sm"
                  onClick={() => calculateMutation.mutate()}
                  disabled={calculateMutation.isPending}
                >
                  {calculateMutation.isPending ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Calculator className="size-4" />
                  )}
                  {entry.id === null ? "Calcular y guardar" : "Recalcular"}
                </Button>
              ) : null}
            </CardHeader>
            <CardContent>
              <div className="bg-card overflow-x-auto rounded-md border dark:bg-card/80">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50 border-b text-left">
                      <th className="w-10 px-3 py-2"></th>
                      <th className="px-3 py-2 font-medium">Concepto</th>
                      <th className="px-3 py-2 text-center font-medium">Cantidad</th>
                      <th className="px-3 py-2 text-right font-medium">Ingresos</th>
                      <th className="px-3 py-2 text-right font-medium">Descuentos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {concepts.map((c) => (
                      <tr key={c.key} className="border-b last:border-0">
                        <td className="px-3 py-2">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setOpenConcept(c)}
                          >
                            <Search className="size-3.5" />
                          </Button>
                        </td>
                        <td className="px-3 py-2">{c.label}</td>
                        <td className="px-3 py-2 text-center">{c.count}</td>
                        <td className="px-3 py-2 text-right">
                          {c.income !== null ? money(c.income) : "—"}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {c.deduction !== null ? money(c.deduction) : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-muted/50 border-t font-medium">
                      <td className="px-3 py-2" colSpan={2}>
                        <span className="text-primary">Neto a pagar:</span>{" "}
                        {money(entry.net_amount)}
                      </td>
                      <td></td>
                      <td className="px-3 py-2 text-right text-emerald-600 dark:text-emerald-400">
                        Total: {money(entry.gross_amount)}
                      </td>
                      <td className="px-3 py-2 text-right text-destructive">
                        Total: {money(entry.deductions)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ajustes manuales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {entry.id === null ? (
                <p className="text-muted-foreground text-sm">
                  Guarda la planilla con &quot;Calcular y guardar&quot; para poder
                  registrar ajustes manuales.
                </p>
              ) : null}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Jornadas extra</label>
                  <Input
                    type="number"
                    min="0"
                    disabled={entry.period.is_closed || entry.id === null}
                    value={extraShifts ?? entry.extra_shifts}
                    onChange={(e) => setExtraShifts(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Jornadas de descuento</label>
                  <Input
                    type="number"
                    min="0"
                    disabled={entry.period.is_closed || entry.id === null}
                    value={discountShifts ?? entry.discount_shifts}
                    onChange={(e) => setDiscountShifts(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Observaciones</label>
                <Textarea
                  rows={3}
                  disabled={entry.period.is_closed || entry.id === null}
                  value={notes ?? entry.notes ?? ""}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={() => updateMutation.mutate()}
                  disabled={updateMutation.isPending || entry.period.is_closed || entry.id === null}
                >
                  {updateMutation.isPending ? (
                    <Loader2 className="animate-spin" />
                  ) : null}
                  Guardar ajustes
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      <ConceptDetailDialog
        concept={openConcept}
        clientNameById={clientNameById}
        onClose={() => setOpenConcept(null)}
      />
    </div>
  )
}
