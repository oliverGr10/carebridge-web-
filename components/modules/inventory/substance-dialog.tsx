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
import { inventoryApi, type Substance } from "@/lib/api/inventory"
import { ApiError } from "@/lib/api/errors"
import {
  substanceFormSchema,
  type SubstanceFormInput,
} from "@/lib/schemas/inventory"

type SubstanceDialogProps = {
  mode: "create" | "edit"
  substance?: Substance
  trigger?: React.ReactElement
}

function toDefaults(substance?: Substance): SubstanceFormInput {
  return {
    name: substance?.name ?? "",
    price_per_application: substance?.price_per_application ?? 0,
    stock_quantity: substance?.stock_quantity ?? 0,
    stock_minimum_alert: substance?.stock_minimum_alert ?? 0,
  }
}

export function SubstanceDialog({ mode, substance, trigger }: SubstanceDialogProps) {
  const [open, setOpen] = useState(false)
  const [isActive, setIsActive] = useState(substance?.is_active ?? true)
  const queryClient = useQueryClient()

  const form = useForm<SubstanceFormInput>({
    resolver: zodResolver(substanceFormSchema),
    defaultValues: toDefaults(substance),
  })

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) {
      form.reset(toDefaults(substance))
      setIsActive(substance?.is_active ?? true)
    }
  }

  const mutation = useMutation({
    mutationFn: (values: SubstanceFormInput) =>
      mode === "create"
        ? inventoryApi.createSubstance(values)
        : inventoryApi.updateSubstance(substance!.id, { ...values, is_active: isActive }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["substances"] })
      await queryClient.invalidateQueries({ queryKey: ["inventory-alerts"] })
      toast.success(mode === "create" ? "Sustancia creada" : "Sustancia actualizada")
      setOpen(false)
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo guardar la sustancia."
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
              Crear Sustancia
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Crear Sustancia" : "Editar Sustancia"}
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
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="price_per_application"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Precio por aplicación (S/)</FormLabel>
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
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="stock_quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stock actual</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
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
                name="stock_minimum_alert"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mínimo de alerta</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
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
                Activa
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
