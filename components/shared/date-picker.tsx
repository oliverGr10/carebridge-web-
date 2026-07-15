"use client"

import { useState } from "react"
import { format, parseISO } from "date-fns"
import { es } from "date-fns/locale"
import { CalendarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

type DatePickerProps = {
  value?: string
  onChange: (value: string) => void
  disabled?: boolean
  placeholder?: string
  fromYear?: number
  toYear?: number
  minDate?: Date
}

export function DatePicker({
  value,
  onChange,
  disabled,
  placeholder = "Selecciona una fecha",
  fromYear = 1940,
  toYear = new Date().getFullYear(),
  minDate,
}: DatePickerProps) {
  const selected = value ? parseISO(value) : undefined
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            className={cn(
              "w-full justify-start font-normal",
              !selected && "text-muted-foreground"
            )}
          />
        }
      >
        <CalendarIcon className="size-4" />
        {selected ? format(selected, "dd/MM/yyyy", { locale: es }) : placeholder}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="start">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={(date) => {
            if (!date) return
            onChange(format(date, "yyyy-MM-dd"))
            setOpen(false)
          }}
          captionLayout="dropdown"
          startMonth={new Date(fromYear, 0)}
          endMonth={new Date(toYear, 11)}
          locale={es}
          defaultMonth={selected ?? new Date(toYear - 30, 0)}
          disabled={minDate ? { before: minDate } : undefined}
          className="p-0"
        />
      </PopoverContent>
    </Popover>
  )
}
