"use client"

import { useMemo } from "react"
import { format, getDaysInMonth } from "date-fns"
import { es } from "date-fns/locale"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import type { RolEntry } from "@/lib/api/reports"
import {
  SHIFT_CHIP,
  SHIFT_HOURS,
  SHIFT_LABEL,
} from "@/components/modules/staff/shift-legend"

const PROFESSION_LABEL: Record<string, string> = {
  enfermera: "Enfermera",
  tecnico: "Técnico",
}


const SHIFT_SHORT: Record<string, string> = {
  manana: "M",
  tarde: "T",
  noche: "N",
  manana_tarde: "MT",
  manana_tarde_noche: "MTN",
  tarde_noche: "TN",
  noche_manana: "NM",
  no_disponible: "—",
}

type RolGridProps = {
  entries: RolEntry[]
  month: Date
}

export function RolGrid({ entries, month }: RolGridProps) {
  const days = useMemo(() => {
    const total = getDaysInMonth(month)
    return Array.from({ length: total }, (_, i) => {
      const d = new Date(month.getFullYear(), month.getMonth(), i + 1)
      return {
        date: d,
        key: format(d, "yyyy-MM-dd"),
      }
    })
  }, [month])

  const rows = useMemo(() => {
    const byStaff = new Map<
      string,
      { staff_name: string; profession: string; byDate: Map<string, RolEntry> }
    >()
    for (const e of entries) {
      let row = byStaff.get(e.staff_id)
      if (!row) {
        row = { staff_name: e.staff_name, profession: e.profession, byDate: new Map() }
        byStaff.set(e.staff_id, row)
      }
      row.byDate.set(e.date, e)
    }
    return [...byStaff.values()].sort((a, b) =>
      a.staff_name.localeCompare(b.staff_name)
    )
  }, [entries])

  const totalsByDay = useMemo(() => {
    const totals = new Map<string, number>()
    for (const e of entries) {
      totals.set(e.date, (totals.get(e.date) ?? 0) + 1)
    }
    return totals
  }, [entries])

  if (rows.length === 0) return null

  return (
    <div className="bg-card overflow-x-auto rounded-md border dark:bg-card/80">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-muted border-b">
            <th className="bg-muted sticky left-0 z-10 min-w-40 border-r px-3 py-2 text-left font-medium">
              Colaborador
            </th>
            <th className="min-w-24 border-r px-3 py-2 text-left font-medium">
              Profesión
            </th>
            {days.map((d) => (
              <th
                key={d.key}
                className="min-w-14 border-r px-1 py-2 text-center text-xs font-medium last:border-r-0"
              >
                <div className="capitalize">{format(d.date, "EEE", { locale: es })}</div>
                <div className="text-muted-foreground">{format(d.date, "d")}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.staff_name} className="border-b last:border-0">
              <td className="bg-card sticky left-0 z-10 border-r px-3 py-2 font-medium whitespace-nowrap">
                {row.staff_name}
              </td>
              <td className="text-muted-foreground border-r px-3 py-2 whitespace-nowrap">
                {PROFESSION_LABEL[row.profession] ?? row.profession}
              </td>
              {days.map((d) => {
                const entry = row.byDate.get(d.key)
                return (
                  <td
                    key={d.key}
                    className="border-r px-1 py-1.5 text-center last:border-r-0"
                  >
                    {entry ? (
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <span
                              className={cn(
                                "inline-flex size-7 cursor-default items-center justify-center rounded-md text-[10px] font-semibold",
                                SHIFT_CHIP[entry.shift]
                              )}
                            />
                          }
                        >
                          {SHIFT_SHORT[entry.shift]}
                        </TooltipTrigger>
                        <TooltipContent
                          side="top"
                          className="flex flex-col items-start gap-0.5 text-left"
                        >
                          <p className="font-medium">{SHIFT_LABEL[entry.shift]}</p>
                          <p className="opacity-80">{SHIFT_HOURS[entry.shift]}</p>
                          {entry.client_name ? (
                            <p className="opacity-80">Cliente: {entry.client_name}</p>
                          ) : null}
                          {entry.patient_name ? (
                            <p className="opacity-80">
                              Paciente: {entry.patient_name}
                            </p>
                          ) : null}
                          {entry.service_type_name ? (
                            <p className="opacity-80">
                              Servicio: {entry.service_type_name}
                            </p>
                          ) : null}
                        </TooltipContent>
                      </Tooltip>
                    ) : null}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-muted border-t font-medium">
            <td className="bg-muted sticky left-0 z-10 border-r px-3 py-2">Total</td>
            <td className="border-r px-3 py-2"></td>
            {days.map((d) => (
              <td key={d.key} className="border-r px-1 py-2 text-center text-xs last:border-r-0">
                {totalsByDay.get(d.key) ?? 0}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
