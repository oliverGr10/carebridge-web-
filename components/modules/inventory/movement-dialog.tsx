"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { ArrowLeftRight, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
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
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { inventoryApi, type MovementType } from "@/lib/api/inventory"
import { ApiError } from "@/lib/api/errors"
import { movementFormSchema, type MovementFormInput } from "@/lib/schemas/inventory"

const MOVEMENT_TYPE_LABEL: Record<MovementType, string> = {
  entrada: "Entrada (+)",
  salida: "Salida (-)",
  ajuste: "Ajuste",
}

type MovementDialogProps = {
  itemType: "material" | "substance"
  itemId: string
  itemName: string
  trigger?: React.ReactElement
}

export function MovementDialog({
  itemType,
  itemId,
  itemName,
  trigger,
}: MovementDialogProps) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const form = useForm<MovementFormInput>({
    resolver: zodResolver(movementFormSchema),
    defaultValues: { quantity: 0, movement_type: "entrada", reason: "" },
  })

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) form.reset({ quantity: 0, movement_type: "entrada", reason: "" })
  }

  const movementType = form.watch("movement_type")

  const mutation = useMutation({
    mutationFn: (values: MovementFormInput) => {
      const signedQuantity =
        movementType === "salida"
          ? -Math.abs(values.quantity)
          : movementType === "entrada"
            ? Math.abs(values.quantity)
            : values.quantity
      return inventoryApi.createMovement({
        [itemType === "material" ? "material_id" : "substance_id"]: itemId,
        quantity: signedQuantity,
        movement_type: values.movement_type,
        reason: values.reason || undefined,
      })
    },
    onSuccess: async () => {
      const queryKey = itemType === "material" ? "materials" : "substances"
      await queryClient.invalidateQueries({ queryKey: [queryKey] })
      await queryClient.invalidateQueries({ queryKey: ["inventory-alerts"] })
      toast.success("Movimiento registrado")
      setOpen(false)
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo registrar el movimiento."
      )
    },
  })

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={trigger ?? <Button variant="ghost" size="icon-sm" />}
      >
        {trigger ? null : <ArrowLeftRight className="size-3.5" />}
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Movimiento de stock — {itemName}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="movement_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo</FormLabel>
                  <Select
                    items={MOVEMENT_TYPE_LABEL}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(MOVEMENT_TYPE_LABEL).map(([value, label]) => (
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
            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Cantidad
                    {movementType === "ajuste"
                      ? " (positivo suma, negativo resta)"
                      : ""}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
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
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Motivo (opcional)</FormLabel>
                  <FormControl>
                    <Textarea rows={2} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
                Registrar
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
