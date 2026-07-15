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
import { catalogApi, type CatalogService } from "@/lib/api/catalog"
import { ApiError } from "@/lib/api/errors"
import { serviceFormSchema, type ServiceFormInput } from "@/lib/schemas/catalog"

type ServiceDialogProps = {
  mode: "create" | "edit"
  categoryId: string
  service?: CatalogService
  trigger?: React.ReactElement
}

export function ServiceDialog({
  mode,
  categoryId,
  service,
  trigger,
}: ServiceDialogProps) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const form = useForm<ServiceFormInput>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: { name: service?.name ?? "", sort_order: service?.sort_order },
  })
  const [isActive, setIsActive] = useState(service?.is_active ?? true)

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) {
      form.reset({ name: service?.name ?? "", sort_order: service?.sort_order })
      setIsActive(service?.is_active ?? true)
    }
  }

  const mutation = useMutation({
    mutationFn: (values: ServiceFormInput) =>
      mode === "create"
        ? catalogApi.createService(categoryId, values)
        : catalogApi.updateService(service!.id, { ...values, is_active: isActive }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["catalog-tree"] })
      toast.success(mode === "create" ? "Servicio creado" : "Servicio actualizado")
      setOpen(false)
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo guardar el servicio."
      )
    },
  })

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          trigger ?? (
            <Button size="sm" variant="outline" className="gap-1.5">
              <Plus className="size-4" />
              Crear Servicio
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Crear Servicio" : "Editar Servicio"}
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
              name="sort_order"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Orden (opcional)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="0"
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value === "" ? undefined : e.target.valueAsNumber
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
