"use client"

import { useMemo, useState } from "react"
import { endOfMonth, format, startOfMonth } from "date-fns"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, CalendarRange, Search } from "lucide-react"

import { NavLink } from "@/components/shared/nav-link"
import { IconInput } from "@/components/shared/form-fields"
import { ShiftLegend } from "@/components/modules/staff/shift-legend"
import { RosterCalendar, type RosterEntry } from "@/components/modules/staff/roster-calendar"
import { holidaysApi } from "@/lib/api/holidays"
import { staffApi } from "@/lib/api/staff"

export default function TurnosPersonalPage() {
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [search, setSearch] = useState("")

  const dateFrom = format(startOfMonth(month), "yyyy-MM-dd")
  const dateTo = format(endOfMonth(month), "yyyy-MM-dd")

  const {
    data: shifts,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["all-staff-shifts", dateFrom, dateTo],
    queryFn: () => staffApi.listAllShifts({ date_from: dateFrom, date_to: dateTo }),
  })

  const entries: RosterEntry[] = useMemo(() => {
    const list = shifts ?? []
    const q = search.toLowerCase()
    return list
      .filter(
        (s) =>
          !q ||
          s.staff_name.toLowerCase().includes(q) ||
          s.client_name.toLowerCase().includes(q)
      )
      .map((s) => ({
        id: s.id,
        date: s.date,
        shift: s.shift,
        staffId: s.staff_id,
        staffName: s.staff_name,
        detail: s.client_name,
      }))
  }, [shifts, search])

  const { data: yearHolidays } = useQuery({
    queryKey: ["holidays", month.getFullYear()],
    queryFn: () => holidaysApi.list(month.getFullYear()),
  })
  const holidayByDate = useMemo(
    () => new Map((yearHolidays ?? []).map((h) => [h.date, h.name])),
    [yearHolidays]
  )

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <NavLink
        href="/personal"
        className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" />
        Volver a Personal
      </NavLink>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <CalendarRange className="size-4.5" />
            </span>
            Turnos Personal
          </h1>
          <p className="text-muted-foreground text-sm">
            Quiénes trabajan, a qué hora y con qué cliente, de un vistazo.
          </p>
        </div>
        <IconInput
          icon={Search}
          placeholder="Buscar colaborador o cliente…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-9 max-w-xs"
        />
      </div>

      <ShiftLegend />

      <RosterCalendar
        month={month}
        onMonthChange={setMonth}
        entries={entries}
        onRefresh={() => refetch()}
        isLoading={isLoading || isFetching}
        holidayByDate={holidayByDate}
      />
    </div>
  )
}
