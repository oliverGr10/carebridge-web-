"use client"

import * as React from "react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import type { DayButton } from "react-day-picker"
import { ChevronLeft, ChevronRight, PartyPopper, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import type { ShiftType } from "@/lib/api/staff"
import {
  SHIFT_DAY_BG,
  SHIFT_DOT,
  SHIFT_HOURS,
  SHIFT_LABEL,
} from "@/components/modules/staff/shift-legend"

type ShiftCalendarEntry = {
  date: string
  shift: ShiftType
  detail?: string
}

type ShiftCalendarProps = {
  title: string
  month: Date
  onMonthChange: (month: Date) => void
  entries: ShiftCalendarEntry[]
  onDayClick: (date: Date) => void
  onRefresh?: () => void
  refreshLabel?: string
  isLoading?: boolean
  holidayByDate?: Map<string, string>
}

function makeDayButton(
  entryByDate: Map<string, ShiftCalendarEntry>,
  holidayByDate: Map<string, string>
) {
  return function ShiftDayButton({
    className,
    day,
    modifiers,
    ...props
  }: React.ComponentProps<typeof DayButton>) {
    const dateKey = format(day.date, "yyyy-MM-dd")
    const entry = entryByDate.get(dateKey)
    const holidayName = holidayByDate.get(dateKey)

    const button = (
      <Button
        variant="ghost"
        size="icon"
        data-selected-single={false}
        className={cn(
          "relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) cursor-pointer items-center justify-center rounded-(--cell-radius) border-0 font-normal leading-none",
          entry && SHIFT_DAY_BG[entry.shift],
          holidayName && "ring-1 ring-inset ring-amber-500/70",
          modifiers.today &&
            "ring-primary/70 ring-2 ring-inset font-semibold",
          modifiers.outside && "text-muted-foreground/50",
          className
        )}
        {...props}
      >
        <span>{day.date.getDate()}</span>
        {holidayName ? (
          <PartyPopper className="absolute top-0.5 right-0.5 size-2.5 text-amber-500" />
        ) : null}
      </Button>
    )

    if (!entry && !holidayName) return button

    return (
      <Tooltip>
        <TooltipTrigger render={button} />
        <TooltipContent
          side="top"
          className="flex max-w-56 flex-col items-start gap-0.5 text-left whitespace-normal"
        >
          {entry ? (
            <>
              <div className="flex items-center gap-1.5 font-medium">
                <span className={cn("size-1.5 rounded-full", SHIFT_DOT[entry.shift])} />
                {SHIFT_LABEL[entry.shift]}
              </div>
              <p className="opacity-80">{SHIFT_HOURS[entry.shift]}</p>
              {entry.detail ? <p className="opacity-80">{entry.detail}</p> : null}
            </>
          ) : null}
          {holidayName ? (
            <div className="flex items-center gap-1.5 font-medium text-amber-600 dark:text-amber-400">
              <PartyPopper className="size-3.5" />
              Feriado: {holidayName}
            </div>
          ) : null}
        </TooltipContent>
      </Tooltip>
    )
  }
}

export function ShiftCalendar({
  title,
  month,
  onMonthChange,
  entries,
  onDayClick,
  onRefresh,
  refreshLabel = "Actualizar",
  isLoading,
  holidayByDate,
}: ShiftCalendarProps) {
  const entryByDate = new Map(entries.map((e) => [e.date, e]))
  const holidays = holidayByDate ?? new Map()
  const DayButtonComponent = React.useMemo(
    () => makeDayButton(entryByDate, holidays),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entries, holidayByDate]
  )

  return (
    <div className="border-border/60 bg-card overflow-hidden rounded-xl border shadow-sm dark:bg-card/80">
      <div className="bg-muted/40 flex items-center justify-between border-b px-4 py-2.5">
        <h2 className="text-sm font-semibold tracking-wide uppercase">{title}</h2>
        {onRefresh ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={onRefresh}
                  disabled={isLoading}
                />
              }
            >
              <RefreshCw className={isLoading ? "size-4 animate-spin" : "size-4"} />
            </TooltipTrigger>
            <TooltipContent side="left">{refreshLabel}</TooltipContent>
          </Tooltip>
        ) : null}
      </div>
      <div className="flex items-center justify-between px-4 pt-3">
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() =>
            onMonthChange(new Date(month.getFullYear(), month.getMonth() - 1, 1))
          }
        >
          <ChevronLeft className="size-4" />
        </Button>
        <p className="text-sm font-medium capitalize">
          {format(month, "MMMM 'de' yyyy", { locale: es })}
        </p>
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() =>
            onMonthChange(new Date(month.getFullYear(), month.getMonth() + 1, 1))
          }
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
      <Calendar
        mode="single"
        selected={undefined}
        month={month}
        onMonthChange={onMonthChange}
        onDayClick={onDayClick}
        locale={es}
        showOutsideDays
        className="w-full bg-transparent pb-3"
        classNames={{
          root: "w-full",
          months: "w-full",
          month: "w-full",
          month_grid: "w-full",
          month_caption: "hidden",
          nav: "hidden",
          today: "",
        }}
        components={{ DayButton: DayButtonComponent }}
      />
    </div>
  )
}
