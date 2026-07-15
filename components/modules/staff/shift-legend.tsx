import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { ShiftType } from "@/lib/api/staff"

export const SHIFT_LABEL: Record<ShiftType, string> = {
  manana: "Mañana",
  tarde: "Tarde",
  noche: "Noche",
  manana_tarde: "Mañana-Tarde",
  manana_tarde_noche: "Mañana-Tarde-Noche",
  tarde_noche: "Tarde-Noche",
  noche_manana: "Noche-Mañana",
  no_disponible: "No disponible",
}

export const SHIFT_HOURS: Record<ShiftType, string> = {
  manana: "08:00 am - 02:00 pm",
  tarde: "02:00 pm - 08:00 pm",
  noche: "08:00 pm - 08:00 am",
  manana_tarde: "08:00 am - 08:00 pm",
  manana_tarde_noche: "08:00 am - 08:00 am",
  tarde_noche: "02:00 pm - 08:00 am",
  noche_manana: "08:00 pm - 02:00 pm",
  no_disponible: "—",
}

export const SHIFT_DOT: Record<ShiftType, string> = {
  manana: "bg-amber-500",
  tarde: "bg-orange-500",
  noche: "bg-indigo-500",
  manana_tarde: "bg-emerald-500",
  manana_tarde_noche: "bg-fuchsia-500",
  tarde_noche: "bg-teal-500",
  noche_manana: "bg-blue-500",
  no_disponible: "bg-zinc-400 dark:bg-zinc-500",
}

export const SHIFT_CHIP: Record<ShiftType, string> = {
  manana: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  tarde: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
  noche: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
  manana_tarde: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  manana_tarde_noche: "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300",
  tarde_noche: "bg-teal-500/15 text-teal-700 dark:text-teal-300",
  noche_manana: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  no_disponible: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-300",
}

export const SHIFT_DAY_BG: Record<ShiftType, string> = {
  manana: "bg-amber-500/15 dark:bg-amber-400/20",
  tarde: "bg-orange-500/15 dark:bg-orange-400/20",
  noche: "bg-indigo-500/15 dark:bg-indigo-400/20",
  manana_tarde: "bg-emerald-500/15 dark:bg-emerald-400/20",
  manana_tarde_noche: "bg-fuchsia-500/15 dark:bg-fuchsia-400/20",
  tarde_noche: "bg-teal-500/15 dark:bg-teal-400/20",
  noche_manana: "bg-blue-500/15 dark:bg-blue-400/20",
  no_disponible: "bg-zinc-500/15 dark:bg-zinc-400/20",
}

const SHIFT_ORDER: ShiftType[] = [
  "manana",
  "tarde",
  "noche",
  "manana_tarde",
  "manana_tarde_noche",
  "tarde_noche",
  "noche_manana",
  "no_disponible",
]

export function ShiftLegend() {
  return (
    <div className="flex flex-wrap gap-3">
      {SHIFT_ORDER.map((shift) => (
        <Tooltip key={shift}>
          <TooltipTrigger
            render={
              <div
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${SHIFT_CHIP[shift]}`}
              />
            }
          >
            <span className={`size-2 shrink-0 rounded-full ${SHIFT_DOT[shift]}`} />
            {SHIFT_LABEL[shift]}
          </TooltipTrigger>
          <TooltipContent side="bottom">{SHIFT_HOURS[shift]}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
}
