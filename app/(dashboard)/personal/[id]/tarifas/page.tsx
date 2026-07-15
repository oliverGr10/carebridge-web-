"use client"

import { use, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { ArrowLeft, DollarSign, Loader2, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EmptyState } from "@/components/shared/empty-state"
import { NavLink } from "@/components/shared/nav-link"
import { ApiError } from "@/lib/api/errors"
import { catalogApi } from "@/lib/api/catalog"
import { staffApi } from "@/lib/api/staff"
import {
  procedureRateFormSchema,
  rateFormSchema,
  type ProcedureRateFormInput,
  type RateFormInput,
} from "@/lib/schemas/staff"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

function BaseRateCard({ staffId }: { staffId: string }) {
  const queryClient = useQueryClient()
  const { canEdit } = useModulePermissions("personal")

  const { data: staff, isLoading } = useQuery({
    queryKey: ["staff-detail", staffId],
    queryFn: () => staffApi.get(staffId),
  })

  const form = useForm<RateFormInput>({
    resolver: zodResolver(rateFormSchema),
    values: {
      hourly_rate: staff?.current_rate?.hourly_rate ?? 0,
      shift_rate: staff?.current_rate?.shift_rate ?? 0,
      sunday_surcharge_percent: staff?.current_rate?.sunday_surcharge_percent ?? 0,
    },
  })

  const mutation = useMutation({
    mutationFn: (values: RateFormInput) => staffApi.setRate(staffId, values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["staff-detail", staffId] })
      toast.success("Tarifa base actualizada")
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo actualizar la tarifa."
      )
    },
  })

  if (isLoading) return <Skeleton className="h-56 w-full" />

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="size-4" />
          Tarifa base
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
            className="space-y-4"
          >
            <fieldset disabled={!canEdit} className="grid gap-4 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="hourly_rate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tarifa por hora (S/)</FormLabel>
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
                name="shift_rate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tarifa por turno (S/)</FormLabel>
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
                name="sunday_surcharge_percent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recargo domingo (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        {...field}
                        onChange={(e) => field.onChange(e.target.valueAsNumber)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </fieldset>
            {staff?.current_rate ? (
              <p className="text-muted-foreground text-xs">
                Vigente desde {staff.current_rate.effective_from}. Al guardar se
                cierra la tarifa actual y comienza una nueva desde hoy.
              </p>
            ) : null}
            {canEdit ? (
              <div className="flex justify-end">
                <Button type="submit" disabled={mutation.isPending}>
                  {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
                  Guardar tarifa
                </Button>
              </div>
            ) : null}
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

function AddProcedureRateDialog({ staffId }: { staffId: string }) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const { data: tree } = useQuery({
    queryKey: ["catalog-tree"],
    queryFn: () => catalogApi.getTree(),
    enabled: open,
  })

  const serviceTypes = (tree ?? []).flatMap((category) =>
    category.services.flatMap((service) =>
      service.service_types.map((type) => ({
        ...type,
        fullLabel: `${category.name} · ${service.name} · ${type.name}`,
      }))
    )
  )

  const form = useForm<ProcedureRateFormInput>({
    resolver: zodResolver(procedureRateFormSchema),
    defaultValues: { service_type_id: "", rate: 0 },
  })

  const mutation = useMutation({
    mutationFn: (values: ProcedureRateFormInput) =>
      staffApi.setProcedureRate(staffId, values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["staff-procedure-rates", staffId],
      })
      toast.success("Tarifa por procedimiento guardada")
      setOpen(false)
      form.reset({ service_type_id: "", rate: 0 })
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo guardar la tarifa."
      )
    },
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" className="gap-1.5" />}>
        <Plus className="size-4" />
        Agregar tarifa
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tarifa por procedimiento</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="service_type_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Procedimiento</FormLabel>
                  <Select
                    items={Object.fromEntries(
                      serviceTypes.map((t) => [t.id, t.fullLabel])
                    )}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecciona un procedimiento" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {serviceTypes.map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.fullLabel}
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
              name="rate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tarifa (S/)</FormLabel>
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

function ProcedureRatesCard({ staffId }: { staffId: string }) {
  const { canEdit } = useModulePermissions("personal")
  const { data: rates, isLoading } = useQuery({
    queryKey: ["staff-procedure-rates", staffId],
    queryFn: () => staffApi.listProcedureRates(staffId),
  })

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Tarifas por procedimiento</CardTitle>
        {canEdit ? <AddProcedureRateDialog staffId={staffId} /> : null}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-24 w-full" />
        ) : !rates || rates.length === 0 ? (
          <EmptyState
            icon={DollarSign}
            title="Sin tarifas por procedimiento"
            description="Si no configuras una, se usa el precio de catálogo por defecto."
          />
        ) : (
          <div className="divide-y">
            {rates.map((rate) => (
              <div
                key={rate.service_type_id}
                className="flex items-center justify-between py-2 text-sm"
              >
                <span>{rate.service_type_name}</span>
                <span className="font-medium">S/ {rate.rate.toFixed(2)}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default function TarifasPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)

  const { data: staff } = useQuery({
    queryKey: ["staff-detail", id],
    queryFn: () => staffApi.get(id),
  })

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <NavLink
        href={`/personal/${id}`}
        className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" />
        Volver al colaborador
      </NavLink>

      <div>
        <h1 className="text-2xl font-semibold">Tarifas</h1>
        <p className="text-muted-foreground text-sm">
          {staff ? `${staff.first_name} ${staff.last_name}` : "Cargando…"} —
          tarifa base y tarifas por procedimiento.
        </p>
      </div>

      <BaseRateCard staffId={id} />
      <ProcedureRatesCard staffId={id} />
    </div>
  )
}
