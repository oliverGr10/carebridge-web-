"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import type { DayButton } from "react-day-picker"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight, PartyPopper, RefreshCw } from "lucide-react"
import type { ShiftType } from "@/lib/api/staff"
import { useNavigation } from "@/components/providers/navigation-provider"
import {
  SHIFT_CHIP,
  SHIFT_DOT,
  SHIFT_HOURS,
  SHIFT_LABEL,
} from "@/components/modules/staff/shift-legend"

export type RosterEntry = {
  id: string
  date: string
  shift: ShiftType
  staffId: string
  staffName: string
  detail?: string
}

type RosterCalendarProps = {
  month: Date
  onMonthChange: (month: Date) => void
  entries: RosterEntry[]
  onRefresh?: () => void
  isLoading?: boolean
  holidayByDate?: Map<string, string>
}

const MAX_NAMES = 3

function shortName(fullName: string) {
  const parts = fullName.trim().split(/\s+/)
  if (parts.length === 1) return parts[0]
  return `${parts[0]} ${parts[1][0]}.`
}

function makeDayButton(
  entriesByDate: Map<string, RosterEntry[]>,
  holidayByDate: Map<string, string>
) {
  return function RosterDayButton({
    className,
    day,
    modifiers,
    ...props
  }: React.ComponentProps<typeof DayButton>) {
    const dateKey = format(day.date, "yyyy-MM-dd")
    const dayEntries = entriesByDate.get(dateKey) ?? []
    const holidayName = holidayByDate.get(dateKey)

    const button = (
      <Button
        variant="ghost"
        data-selected-single={false}
        className={cn(
          "relative isolate z-10 flex h-full min-h-24 w-full flex-col items-stretch justify-start gap-1 rounded-(--cell-radius) border border-border/50 p-1.5 text-left font-normal leading-none",
          dayEntries.length > 0 && "cursor-pointer",
          holidayName && "ring-1 ring-inset ring-amber-500/70",
          modifiers.today && "ring-primary/70 ring-2 ring-inset font-semibold",
          modifiers.outside && "text-muted-foreground/50",
          className
        )}
        {...props}
      >
        <span className="flex items-center justify-between text-xs">
          {day.date.getDate()}
          {holidayName ? (
            <PartyPopper className="size-2.5 text-amber-500" />
          ) : null}
        </span>
        {dayEntries.length > 0 ? (
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 overflow-hidden">
            {dayEntries.slice(0, MAX_NAMES).map((entry) => (
              <span
                key={entry.id}
                className={cn(
                  "truncate rounded px-1 py-0.5 text-[10px] leading-tight font-medium",
                  SHIFT_CHIP[entry.shift]
                )}
              >
                {shortName(entry.staffName)}
              </span>
            ))}
            {dayEntries.length > MAX_NAMES ? (
              <span className="text-muted-foreground px-1 text-[10px] leading-none">
                +{dayEntries.length - MAX_NAMES} más
              </span>
            ) : null}
          </div>
        ) : null}
      </Button>
    )

    if (dayEntries.length === 0 && !holidayName) return button

    return (
      <Tooltip>
        <TooltipTrigger render={button} />
        <TooltipContent
          side="top"
          className="flex max-w-72 flex-col items-start gap-2 text-left whitespace-normal"
        >
          {holidayName ? (
            <div className="flex items-center gap-1.5 font-medium text-amber-600 dark:text-amber-400">
              <PartyPopper className="size-3.5" />
              Feriado: {holidayName}
            </div>
          ) : null}
          {dayEntries.map((entry) => (
            <div key={entry.id} className="w-full">
              <div className="flex items-center gap-1.5 font-medium">
                <span
                  className={cn("size-1.5 shrink-0 rounded-full", SHIFT_DOT[entry.shift])}
                />
                {entry.staffName}
              </div>
              <p className="pl-3 opacity-80">
                {SHIFT_LABEL[entry.shift]} · {SHIFT_HOURS[entry.shift]}
              </p>
              {entry.detail ? (
                <p className="pl-3 opacity-80">{entry.detail}</p>
              ) : null}
            </div>
          ))}
        </TooltipContent>
      </Tooltip>
    )
  }
}

export function RosterCalendar({
  month,
  onMonthChange,
  entries,
  onRefresh,
  isLoading,
  holidayByDate,
}: RosterCalendarProps) {
  const router = useRouter()
  const { startNavigation } = useNavigation()
  const [picker, setPicker] = React.useState<{
    date: Date
    entries: RosterEntry[]
  } | null>(null)

  const entriesByDate = React.useMemo(() => {
    const map = new Map<string, RosterEntry[]>()
    for (const entry of entries) {
      const list = map.get(entry.date) ?? []
      list.push(entry)
      map.set(entry.date, list)
    }
    return map
  }, [entries])

  function goToStaff(staffId: string) {
    setPicker(null)
    startNavigation("Abriendo calendario del colaborador…")
    router.push(`/personal/${staffId}/disponibilidad`)
  }

  function handleDayClick(date: Date) {
    const dayEntries = entriesByDate.get(format(date, "yyyy-MM-dd")) ?? []
    if (dayEntries.length === 0) return
    if (dayEntries.length === 1) {
      goToStaff(dayEntries[0].staffId)
      return
    }
    setPicker({ date, entries: dayEntries })
  }

  const holidays = holidayByDate ?? new Map()
  const DayButtonComponent = React.useMemo(
    () => makeDayButton(entriesByDate, holidays),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entriesByDate, holidayByDate]
  )

  return (
    <div className="border-border/60 bg-card overflow-hidden rounded-xl border shadow-sm dark:bg-card/80">
      <div className="flex items-center justify-between px-4 pt-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() =>
            onMonthChange(new Date(month.getFullYear(), month.getMonth() - 1, 1))
          }
        >
          <ChevronLeft className="size-4" />
        </Button>
        <p className="text-lg font-semibold capitalize">
          {format(month, "MMMM 'de' yyyy", { locale: es })}
        </p>
        <div className="flex items-center gap-1">
          {onRefresh ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onRefresh}
                    disabled={isLoading}
                  />
                }
              >
                <RefreshCw
                  className={isLoading ? "size-4 animate-spin" : "size-4"}
                />
              </TooltipTrigger>
              <TooltipContent side="left">Actualizar</TooltipContent>
            </Tooltip>
          ) : null}
          <Button
            variant="outline"
            size="icon"
            onClick={() =>
              onMonthChange(new Date(month.getFullYear(), month.getMonth() + 1, 1))
            }
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
      <Calendar
        mode="single"
        selected={undefined}
        month={month}
        onMonthChange={onMonthChange}
        onDayClick={handleDayClick}
        locale={es}
        showOutsideDays
        className="w-full bg-transparent p-4 [--cell-size:--spacing(24)]"
        classNames={{
          root: "w-full",
          months: "w-full",
          month: "w-full",
          month_grid: "w-full border-separate border-spacing-1",
          month_caption: "hidden",
          nav: "hidden",
          weekday: "flex-1 text-sm",
          day: "aspect-auto h-(--cell-size) w-full p-0",
          today: "",
        }}
        components={{ DayButton: DayButtonComponent }}
      />

      <Dialog open={picker !== null} onOpenChange={(open) => !open && setPicker(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {picker
                ? format(picker.date, "EEEE d 'de' MMMM", { locale: es })
                : ""}
            </DialogTitle>
          </DialogHeader>
          <div className="-mx-1 space-y-1">
            {picker?.entries.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => goToStaff(entry.staffId)}
                className="hover:bg-muted flex w-full items-center gap-3 rounded-md px-3 py-2 text-left"
              >
                <span
                  className={cn("size-2 shrink-0 rounded-full", SHIFT_DOT[entry.shift])}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">
                    {entry.staffName}
                  </span>
                  <span className="text-muted-foreground block truncate text-xs">
                    {SHIFT_LABEL[entry.shift]} · {SHIFT_HOURS[entry.shift]}
                    {entry.detail ? ` · ${entry.detail}` : ""}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
