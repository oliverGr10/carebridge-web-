"use client"

import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import {
  AlertTriangle,
  ArrowLeftRight,
  Loader2,
  Package,
  Pencil,
  Search,
  Trash2,
  X,
} from "lucide-react"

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
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { DataTable } from "@/components/shared/data-table"
import { IconInput } from "@/components/shared/form-fields"
import { StockStatusBadge } from "@/components/modules/inventory/stock-badge"
import { MaterialDialog } from "@/components/modules/inventory/material-dialog"
import { MovementDialog } from "@/components/modules/inventory/movement-dialog"
import { inventoryApi, type Material } from "@/lib/api/inventory"
import { ApiError } from "@/lib/api/errors"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

function DeleteButton({ material }: { material: Material }) {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)

  const mutation = useMutation({
    mutationFn: () => inventoryApi.deleteMaterial(material.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["materials"] })
      await queryClient.invalidateQueries({ queryKey: ["inventory-alerts"] })
      toast.success("Material eliminado")
      setOpen(false)
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : "No se pudo eliminar.")
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger
          render={
            <AlertDialogTrigger render={<Button variant="ghost" size="icon-sm" />}>
              <Trash2 className="text-destructive size-3.5" />
            </AlertDialogTrigger>
          }
        />
        <TooltipContent side="top">Eliminar</TooltipContent>
      </Tooltip>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar &quot;{material.name}&quot;?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción desactiva el material (baja lógica).
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault()
              mutation.mutate()
            }}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

const columns: ColumnDef<Material, unknown>[] = [
  {
    id: "name",
    header: "Nombre",
    cell: ({ row }) => (
      <span>
        {row.original.name}
        {row.original.variant ? (
          <span className="text-muted-foreground"> — {row.original.variant}</span>
        ) : null}
      </span>
    ),
  },
  {
    id: "stock",
    header: "Stock",
    cell: ({ row }) => row.original.stock_quantity,
  },
  {
    id: "min",
    header: "Mínimo",
    cell: ({ row }) => row.original.stock_minimum_alert,
  },
  {
    id: "status",
    header: "Estado",
    cell: ({ row }) => <StockStatusBadge status={row.original.stock_status} />,
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <MaterialRowActions material={row.original} />,
  },
]

function MaterialRowActions({ material }: { material: Material }) {
  const { canEdit, canDelete } = useModulePermissions("materiales")
  return (
    <div className="flex justify-end gap-1">
      {canEdit ? (
        <Tooltip>
          <MovementDialog
            itemType="material"
            itemId={material.id}
            itemName={material.name}
            trigger={
              <TooltipTrigger render={<Button variant="ghost" size="icon-sm" />}>
                <ArrowLeftRight className="size-3.5" />
              </TooltipTrigger>
            }
          />
          <TooltipContent side="top">Movimiento de stock</TooltipContent>
        </Tooltip>
      ) : null}
      {canEdit ? (
        <Tooltip>
          <MaterialDialog
            mode="edit"
            material={material}
            trigger={
              <TooltipTrigger render={<Button variant="ghost" size="icon-sm" />}>
                <Pencil className="size-3.5" />
              </TooltipTrigger>
            }
          />
          <TooltipContent side="top">Editar</TooltipContent>
        </Tooltip>
      ) : null}
      {canDelete ? <DeleteButton material={material} /> : null}
    </div>
  )
}

export default function MaterialesPage() {
  const { canCreate } = useModulePermissions("materiales")
  const [search, setSearch] = useState("")

  const { data: materials, isLoading } = useQuery({
    queryKey: ["materials"],
    queryFn: () => inventoryApi.listMaterials(),
  })

  const { data: alerts } = useQuery({
    queryKey: ["inventory-alerts"],
    queryFn: () => inventoryApi.listAlerts(),
  })

  const materialAlerts = (alerts ?? []).filter((a) => a.item_type === "material")

  const filtered = useMemo(() => {
    const list = materials ?? []
    if (!search) return list
    const q = search.toLowerCase()
    return list.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        (m.variant ?? "").toLowerCase().includes(q)
    )
  }, [materials, search])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Package className="size-4.5" />
            </span>
            Materiales
          </h1>
          <p className="text-muted-foreground text-sm">
            Insumos y equipos usados en los procedimientos, con su stock.
          </p>
        </div>
        {canCreate ? <MaterialDialog mode="create" /> : null}
      </div>

      {materialAlerts.length > 0 ? (
        <div className="flex items-start gap-2 rounded-md bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p>
            {materialAlerts.length} material
            {materialAlerts.length === 1 ? "" : "es"} con stock bajo o agotado:{" "}
            {materialAlerts.map((a) => a.name).join(", ")}
          </p>
        </div>
      ) : null}

      <div className="flex items-center gap-2">
        <IconInput
          icon={Search}
          placeholder="Buscar por nombre o variante…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-9 max-w-xs"
        />
        {search ? (
          <Button variant="ghost" size="sm" onClick={() => setSearch("")}>
            <X className="size-4" />
            Limpiar
          </Button>
        ) : null}
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        isLoading={isLoading}
        emptyTitle="Aún no hay materiales registrados"
        emptyDescription="Crea el primer material para llevar su stock."
      />
    </div>
  )
}
