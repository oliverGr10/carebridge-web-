"use client"

import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import { ChevronRight, Loader2, Pencil, Stethoscope, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { DataTable } from "@/components/shared/data-table"
import { EmptyState } from "@/components/shared/empty-state"
import { CategoryDialog } from "@/components/modules/catalog/category-dialog"
import { ServiceDialog } from "@/components/modules/catalog/service-dialog"
import { ServiceTypeDialog } from "@/components/modules/catalog/service-type-dialog"
import {
  catalogApi,
  type CatalogCategory,
  type CatalogService,
  type ServiceType,
} from "@/lib/api/catalog"
import { ApiError } from "@/lib/api/errors"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

const PROFESSION_LABEL: Record<string, string> = {
  enfermera: "Enfermera",
  tecnico: "Técnico",
}

const LEVEL_LABEL: Record<string, string> = {
  nivel_1: "Nivel 1",
  nivel_2: "Nivel 2",
  nivel_3: "Nivel 3",
}

function ActiveBadge({ isActive }: { isActive: boolean }) {
  return isActive ? (
    <Badge className="bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-400/25">
      Activo
    </Badge>
  ) : (
    <Badge variant="secondary">Inactivo</Badge>
  )
}

function DeleteIconButton({
  title,
  description,
  onConfirm,
  isPending,
}: {
  title: string
  description: string
  onConfirm: () => void
  isPending: boolean
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="ghost" size="icon-sm" />}>
        <Trash2 className="text-destructive size-3.5" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault()
              onConfirm()
            }}
            disabled={isPending}
          >
            {isPending ? <Loader2 className="animate-spin" /> : null}
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function RowActionsCell({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="flex justify-end gap-1"
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  )
}

export default function ServiciosPage() {
  const queryClient = useQueryClient()
  const { canCreate, canEdit, canDelete } = useModulePermissions("servicios")
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null)

  const { data: categories, isLoading } = useQuery({
    queryKey: ["catalog-tree"],
    queryFn: () => catalogApi.getTree(),
  })

  const selectedCategory = useMemo(
    () => categories?.find((c) => c.id === selectedCategoryId) ?? null,
    [categories, selectedCategoryId]
  )
  const selectedService = useMemo(
    () => selectedCategory?.services.find((s) => s.id === selectedServiceId) ?? null,
    [selectedCategory, selectedServiceId]
  )

  const deleteCategoryMutation = useMutation({
    mutationFn: (id: string) => catalogApi.deleteCategory(id),
    onSuccess: async (_data, id) => {
      await queryClient.invalidateQueries({ queryKey: ["catalog-tree"] })
      toast.success("Categoría eliminada")
      if (selectedCategoryId === id) {
        setSelectedCategoryId(null)
        setSelectedServiceId(null)
      }
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : "No se pudo eliminar.")
    },
  })

  const deleteServiceMutation = useMutation({
    mutationFn: (id: string) => catalogApi.deleteService(id),
    onSuccess: async (_data, id) => {
      await queryClient.invalidateQueries({ queryKey: ["catalog-tree"] })
      toast.success("Servicio eliminado")
      if (selectedServiceId === id) setSelectedServiceId(null)
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : "No se pudo eliminar.")
    },
  })

  const deleteServiceTypeMutation = useMutation({
    mutationFn: (id: string) => catalogApi.deleteServiceType(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["catalog-tree"] })
      toast.success("Tipo de servicio eliminado")
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : "No se pudo eliminar.")
    },
  })

  const categoryColumns: ColumnDef<CatalogCategory, unknown>[] = [
    {
      id: "name",
      header: "Nombre",
      cell: ({ row }) => (
        <span className="flex items-center gap-1.5 font-medium">
          {row.original.name}
          <ChevronRight className="text-muted-foreground size-3.5" />
        </span>
      ),
    },
    {
      id: "services",
      header: "Servicios",
      cell: ({ row }) => {
        const n = row.original.services.length
        return `${n} servicio${n === 1 ? "" : "s"}`
      },
    },
    {
      id: "status",
      header: "Estado",
      cell: ({ row }) => <ActiveBadge isActive={row.original.is_active} />,
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <RowActionsCell>
          {canEdit ? (
            <CategoryDialog
              mode="edit"
              category={row.original}
              trigger={
                <Button variant="ghost" size="icon-sm">
                  <Pencil className="size-3.5" />
                </Button>
              }
            />
          ) : null}
          {canDelete ? (
            <DeleteIconButton
              title={`¿Eliminar "${row.original.name}"?`}
              description="Esta acción desactiva la categoría y sus servicios no estarán disponibles (baja lógica)."
              onConfirm={() => deleteCategoryMutation.mutate(row.original.id)}
              isPending={deleteCategoryMutation.isPending}
            />
          ) : null}
        </RowActionsCell>
      ),
    },
  ]

  const serviceColumns: ColumnDef<CatalogService, unknown>[] = [
    {
      id: "name",
      header: "Nombre",
      cell: ({ row }) => (
        <span className="flex items-center gap-1.5 font-medium">
          {row.original.name}
          <ChevronRight className="text-muted-foreground size-3.5" />
        </span>
      ),
    },
    {
      id: "types",
      header: "Tipos",
      cell: ({ row }) => {
        const n = row.original.service_types.length
        return `${n} tipo${n === 1 ? "" : "s"}`
      },
    },
    {
      id: "status",
      header: "Estado",
      cell: ({ row }) => <ActiveBadge isActive={row.original.is_active} />,
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <RowActionsCell>
          {canEdit ? (
            <ServiceDialog
              mode="edit"
              categoryId={row.original.category_id}
              service={row.original}
              trigger={
                <Button variant="ghost" size="icon-sm">
                  <Pencil className="size-3.5" />
                </Button>
              }
            />
          ) : null}
          {canDelete ? (
            <DeleteIconButton
              title={`¿Eliminar "${row.original.name}"?`}
              description="Esta acción desactiva el servicio y no estará disponible (baja lógica)."
              onConfirm={() => deleteServiceMutation.mutate(row.original.id)}
              isPending={deleteServiceMutation.isPending}
            />
          ) : null}
        </RowActionsCell>
      ),
    },
  ]

  const serviceTypeColumns: ColumnDef<ServiceType, unknown>[] = [
    { id: "name", header: "Nombre", accessorFn: (t) => t.name },
    {
      id: "profession",
      header: "Profesión",
      cell: ({ row }) => PROFESSION_LABEL[row.original.profession],
    },
    {
      id: "level",
      header: "Nivel",
      cell: ({ row }) => LEVEL_LABEL[row.original.level],
    },
    {
      id: "price",
      header: "Precio",
      cell: ({ row }) =>
        row.original.price != null ? `S/ ${row.original.price.toFixed(2)}` : "Cotizar",
    },
    {
      id: "surcharge",
      header: "Recargo dom.",
      cell: ({ row }) => `${row.original.sunday_surcharge_percent}%`,
    },
    {
      id: "requires",
      header: "Requiere",
      cell: ({ row }) => {
        const parts = []
        if (row.original.requires_material) parts.push("Material")
        if (row.original.requires_substance) parts.push("Sustancia")
        return parts.length ? parts.join(", ") : "—"
      },
    },
    {
      id: "status",
      header: "Estado",
      cell: ({ row }) => <ActiveBadge isActive={row.original.is_active} />,
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <RowActionsCell>
          {canEdit ? (
            <ServiceTypeDialog
              mode="edit"
              serviceId={row.original.service_id}
              serviceType={row.original}
              trigger={
                <Button variant="ghost" size="icon-sm">
                  <Pencil className="size-3.5" />
                </Button>
              }
            />
          ) : null}
          {canDelete ? (
            <DeleteIconButton
              title={`¿Eliminar "${row.original.name}"?`}
              description="Esta acción desactiva el tipo de servicio (baja lógica)."
              onConfirm={() => deleteServiceTypeMutation.mutate(row.original.id)}
              isPending={deleteServiceTypeMutation.isPending}
            />
          ) : null}
        </RowActionsCell>
      ),
    },
  ]

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <Stethoscope className="size-4.5" />
          </span>
          Servicios
        </h1>
        <p className="text-muted-foreground text-sm">
          Catálogo de categorías, servicios y tipos de servicio con sus tarifas.
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold tracking-wide uppercase">
              1. Categorías
            </h2>
            <p className="text-muted-foreground text-xs">
              Haz clic en una fila para ver sus servicios.
            </p>
          </div>
          {canCreate ? <CategoryDialog mode="create" /> : null}
        </div>
        {!isLoading && (!categories || categories.length === 0) ? (
          <EmptyState
            icon={Stethoscope}
            title="Aún no hay categorías de servicio"
            description="Crea la primera categoría para empezar a armar el catálogo."
          />
        ) : (
          <DataTable
            columns={categoryColumns}
            data={categories ?? []}
            isLoading={isLoading}
            onRowClick={(c) => {
              setSelectedCategoryId(c.id === selectedCategoryId ? null : c.id)
              setSelectedServiceId(null)
            }}
            isRowSelected={(c) => c.id === selectedCategoryId}
          />
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold tracking-wide uppercase">
              2. Servicios
              {selectedCategory ? ` de "${selectedCategory.name}"` : ""}
            </h2>
            <p className="text-muted-foreground text-xs">
              {selectedCategory
                ? "Haz clic en una fila para ver sus tipos de servicio."
                : "Selecciona una categoría arriba ↑ para ver o crear sus servicios."}
            </p>
          </div>
          {selectedCategory && canCreate ? (
            <ServiceDialog mode="create" categoryId={selectedCategory.id} />
          ) : null}
        </div>
        {!selectedCategory ? (
          <EmptyState
            icon={Stethoscope}
            title="Ninguna categoría seleccionada"
            description="Elige una categoría en la tabla de arriba."
          />
        ) : selectedCategory.services.length === 0 ? (
          <EmptyState
            icon={Stethoscope}
            title="Sin servicios en esta categoría"
            description="Crea el primer servicio dentro de esta categoría."
          />
        ) : (
          <DataTable
            columns={serviceColumns}
            data={selectedCategory.services}
            onRowClick={(s) =>
              setSelectedServiceId(s.id === selectedServiceId ? null : s.id)
            }
            isRowSelected={(s) => s.id === selectedServiceId}
          />
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold tracking-wide uppercase">
              3. Tipos de servicio
              {selectedService ? ` de "${selectedService.name}"` : ""}
            </h2>
            <p className="text-muted-foreground text-xs">
              {selectedService
                ? "Cada tipo define profesión, nivel y tarifa."
                : "Selecciona un servicio arriba ↑ para ver o crear sus tipos."}
            </p>
          </div>
          {selectedService && canCreate ? (
            <ServiceTypeDialog mode="create" serviceId={selectedService.id} />
          ) : null}
        </div>
        {!selectedService ? (
          <EmptyState
            icon={Stethoscope}
            title="Ningún servicio seleccionado"
            description="Elige un servicio en la tabla de arriba."
          />
        ) : selectedService.service_types.length === 0 ? (
          <EmptyState
            icon={Stethoscope}
            title="Sin tipos de servicio"
            description="Crea el primer tipo de servicio con su tarifa."
          />
        ) : (
          <DataTable columns={serviceTypeColumns} data={selectedService.service_types} />
        )}
      </div>
    </div>
  )
}
