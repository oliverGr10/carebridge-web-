"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Loader2, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DatePicker } from "@/components/shared/date-picker"
import { SHIFT_LABEL } from "@/components/modules/staff/shift-legend"
import { holidaysApi, type Holiday } from "@/lib/api/holidays"
import { ApiError } from "@/lib/api/errors"
import { holidayFormSchema, type HolidayFormInput } from "@/lib/schemas/holidays"

type HolidayDialogProps = {
  mode: "create" | "edit"
  holiday?: Holiday
  trigger?: React.ReactElement
}

function toDefaults(holiday?: Holiday): HolidayFormInput {
  return {
    date: holiday?.date ?? "",
    name: holiday?.name ?? "",
    percentage_client: holiday?.percentage_client ?? 0,
    percentage_staff: holiday?.percentage_staff ?? 0,
    shift: holiday?.shift ?? "manana_tarde_noche",
  }
}

export function HolidayDialog({ mode, holiday, trigger }: HolidayDialogProps) {
  const [open, setOpen] = useState(false)
  const [isActive, setIsActive] = useState(holiday?.is_active ?? true)
  const queryClient = useQueryClient()

  const form = useForm<HolidayFormInput>({
    resolver: zodResolver(holidayFormSchema),
    defaultValues: toDefaults(holiday),
  })

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) {
      form.reset(toDefaults(holiday))
      setIsActive(holiday?.is_active ?? true)
    }
  }

  const mutation = useMutation({
    mutationFn: (values: HolidayFormInput) =>
      mode === "create"
        ? holidaysApi.create(values)
        : holidaysApi.update(holiday!.id, { ...values, is_active: isActive }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["holidays"] })
      toast.success(mode === "create" ? "Feriado creado" : "Feriado actualizado")
      setOpen(false)
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo guardar el feriado."
      )
    },
  })

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          trigger ?? (
            <Button className="gap-1.5">
              <Plus className="size-4" />
              Agregar Feriado
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Agregar Feriado" : "Editar Feriado"}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej. Navidad" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fecha</FormLabel>
                  <FormControl>
                    <DatePicker value={field.value} onChange={field.onChange} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="shift"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Turno afectado</FormLabel>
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
                      {Object.entries(SHIFT_LABEL)
                        .filter(([value]) => value !== "no_disponible")
                        .map(([value, label]) => (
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
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="percentage_client"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recargo cliente (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.valueAsNumber)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="percentage_staff"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recargo personal (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.valueAsNumber)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {mode === "edit" ? (
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={isActive}
                  onCheckedChange={(checked) => setIsActive(checked === true)}
                />
                Activo
              </label>
            ) : null}
            <DialogFooter>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
                Guardar
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
