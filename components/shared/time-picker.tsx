"use client"

import { format } from "date-fns"
import { es } from "date-fns/locale"
import { ClockIcon } from "lucide-react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

type TimePickerProps = {
  value?: string
  onChange: (value: string) => void
  disabled?: boolean
  stepMinutes?: number
  className?: string
  minTime?: string
}

function buildSlots(stepMinutes: number) {
  const slots: { value: string; label: string }[] = []
  const base = new Date(2000, 0, 1)

  for (let minutes = 0; minutes < 24 * 60; minutes += stepMinutes) {
    const date = new Date(base)
    date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0)
    const value = format(date, "HH:mm")
    slots.push({ value, label: format(date, "hh:mm a", { locale: es }) })
  }

  return slots
}

export function TimePicker({
  value,
  onChange,
  disabled,
  stepMinutes = 15,
  className,
  minTime,
}: TimePickerProps) {
  const slots = buildSlots(stepMinutes)

  return (
    <Select
      items={Object.fromEntries(slots.map((s) => [s.value, s.label]))}
      value={value}
      onValueChange={(v) => onChange(v as string)}
      disabled={disabled}
    >
      <SelectTrigger className={cn("w-full", className)}>
        <ClockIcon className="size-4 text-muted-foreground" />
        <SelectValue placeholder="Hora" />
      </SelectTrigger>
      <SelectContent className="max-h-64">
        {slots.map((s) => (
          <SelectItem key={s.value} value={s.value} disabled={minTime ? s.value < minTime : false}>
            {s.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
