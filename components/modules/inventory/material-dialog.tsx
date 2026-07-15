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
import { inventoryApi, type Material } from "@/lib/api/inventory"
import { ApiError } from "@/lib/api/errors"
import { materialFormSchema, type MaterialFormInput } from "@/lib/schemas/inventory"

type MaterialDialogProps = {
  mode: "create" | "edit"
  material?: Material
  trigger?: React.ReactElement
}

function toDefaults(material?: Material): MaterialFormInput {
  return {
    name: material?.name ?? "",
    variant: material?.variant ?? undefined,
    stock_quantity: material?.stock_quantity ?? 0,
    stock_minimum_alert: material?.stock_minimum_alert ?? 0,
  }
}

export function MaterialDialog({ mode, material, trigger }: MaterialDialogProps) {
  const [open, setOpen] = useState(false)
  const [isActive, setIsActive] = useState(material?.is_active ?? true)
  const queryClient = useQueryClient()

  const form = useForm<MaterialFormInput>({
    resolver: zodResolver(materialFormSchema),
    defaultValues: toDefaults(material),
  })

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) {
      form.reset(toDefaults(material))
      setIsActive(material?.is_active ?? true)
    }
  }

  const mutation = useMutation({
    mutationFn: (values: MaterialFormInput) =>
      mode === "create"
        ? inventoryApi.createMaterial(values)
        : inventoryApi.updateMaterial(material!.id, { ...values, is_active: isActive }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["materials"] })
      await queryClient.invalidateQueries({ queryKey: ["inventory-alerts"] })
      toast.success(mode === "create" ? "Material creado" : "Material actualizado")
      setOpen(false)
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo guardar el material."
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
              Crear Material
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Crear Material" : "Editar Material"}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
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
                name="variant"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Variante (opcional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej. 18G, 100ml" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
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
