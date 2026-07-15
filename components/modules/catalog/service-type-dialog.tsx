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
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { catalogApi, type ServiceType } from "@/lib/api/catalog"
import { ApiError } from "@/lib/api/errors"
import {
  serviceTypeFormSchema,
  type ServiceTypeFormInput,
} from "@/lib/schemas/catalog"

type ServiceTypeDialogProps = {
  mode: "create" | "edit"
  serviceId: string
  serviceType?: ServiceType
  trigger?: React.ReactElement
}

function toDefaults(serviceType?: ServiceType): ServiceTypeFormInput {
  return {
    name: serviceType?.name ?? "",
    description: serviceType?.description ?? undefined,
    price: serviceType?.price ?? undefined,
    profession: serviceType?.profession ?? "enfermera",
    level: serviceType?.level ?? "nivel_1",
    sunday_surcharge_percent: serviceType?.sunday_surcharge_percent,
    requires_material: serviceType?.requires_material ?? false,
    requires_substance: serviceType?.requires_substance ?? false,
  }
}

export function ServiceTypeDialog({
  mode,
  serviceId,
  serviceType,
  trigger,
}: ServiceTypeDialogProps) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const form = useForm<ServiceTypeFormInput>({
    resolver: zodResolver(serviceTypeFormSchema),
    defaultValues: toDefaults(serviceType),
  })
  const [isActive, setIsActive] = useState(serviceType?.is_active ?? true)

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) {
      form.reset(toDefaults(serviceType))
      setIsActive(serviceType?.is_active ?? true)
    }
  }

  const mutation = useMutation({
    mutationFn: (values: ServiceTypeFormInput) =>
      mode === "create"
        ? catalogApi.createServiceType(serviceId, values)
        : catalogApi.updateServiceType(serviceType!.id, {
            ...values,
            is_active: isActive,
          }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["catalog-tree"] })
      toast.success(
        mode === "create" ? "Tipo de servicio creado" : "Tipo de servicio actualizado"
      )
      setOpen(false)
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "No se pudo guardar el tipo de servicio."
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
              Crear Tipo
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Crear Tipo de Servicio" : "Editar Tipo de Servicio"}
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
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción (opcional)</FormLabel>
                  <FormControl>
                    <Textarea rows={2} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="profession"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Profesión</FormLabel>
                    <Select
                      items={{ enfermera: "Enfermera", tecnico: "Técnico" }}
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="enfermera">Enfermera</SelectItem>
                        <SelectItem value="tecnico">Técnico</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="level"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nivel</FormLabel>
                    <Select
                      items={{
                        nivel_1: "Nivel 1",
                        nivel_2: "Nivel 2",
                        nivel_3: "Nivel 3",
                      }}
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="nivel_1">Nivel 1</SelectItem>
                        <SelectItem value="nivel_2">Nivel 2</SelectItem>
                        <SelectItem value="nivel_3">Nivel 3</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Precio (S/, opcional)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={field.value ?? ""}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value === ""
                              ? undefined
                              : e.target.valueAsNumber
                          )
                        }
                      />
                    </FormControl>
                    <p className="text-muted-foreground text-xs">
                      Déjalo vacío si el precio se cotiza aparte.
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="sunday_surcharge_percent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recargo domingo % (opcional)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        value={field.value ?? ""}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value === ""
                              ? undefined
                              : e.target.valueAsNumber
                          )
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex flex-wrap gap-4">
              <FormField
                control={form.control}
                name="requires_material"
                render={({ field }) => (
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(checked) => field.onChange(checked === true)}
                    />
                    Requiere material
                  </label>
                )}
              />
              <FormField
                control={form.control}
                name="requires_substance"
                render={({ field }) => (
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(checked) => field.onChange(checked === true)}
                    />
                    Requiere sustancia
                  </label>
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
            </div>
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
