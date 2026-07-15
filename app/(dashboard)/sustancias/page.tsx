"use client"

import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import {
  AlertTriangle,
  ArrowLeftRight,
  FlaskConical,
  Loader2,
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
import { SubstanceDialog } from "@/components/modules/inventory/substance-dialog"
import { MovementDialog } from "@/components/modules/inventory/movement-dialog"
import { inventoryApi, type Substance } from "@/lib/api/inventory"
import { ApiError } from "@/lib/api/errors"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

function DeleteButton({ substance }: { substance: Substance }) {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)

  const mutation = useMutation({
    mutationFn: () => inventoryApi.deleteSubstance(substance.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["substances"] })
      await queryClient.invalidateQueries({ queryKey: ["inventory-alerts"] })
      toast.success("Sustancia eliminada")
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
          <AlertDialogTitle>¿Eliminar &quot;{substance.name}&quot;?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción desactiva la sustancia (baja lógica).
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

const columns: ColumnDef<Substance, unknown>[] = [
  { id: "name", header: "Nombre", accessorFn: (s) => s.name },
  {
    id: "price",
    header: "Precio / aplicación",
    cell: ({ row }) => `S/ ${row.original.price_per_application.toFixed(2)}`,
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
    cell: ({ row }) => <SubstanceRowActions substance={row.original} />,
  },
]

function SubstanceRowActions({ substance }: { substance: Substance }) {
  const { canEdit, canDelete } = useModulePermissions("sustancias")
  return (
    <div className="flex justify-end gap-1">
      {canEdit ? (
        <Tooltip>
          <MovementDialog
            itemType="substance"
            itemId={substance.id}
            itemName={substance.name}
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
          <SubstanceDialog
            mode="edit"
            substance={substance}
            trigger={
              <TooltipTrigger render={<Button variant="ghost" size="icon-sm" />}>
                <Pencil className="size-3.5" />
              </TooltipTrigger>
            }
          />
          <TooltipContent side="top">Editar</TooltipContent>
        </Tooltip>
      ) : null}
      {canDelete ? <DeleteButton substance={substance} /> : null}
    </div>
  )
}

export default function SustanciasPage() {
  const { canCreate } = useModulePermissions("sustancias")
  const [search, setSearch] = useState("")

  const { data: substances, isLoading } = useQuery({
    queryKey: ["substances"],
    queryFn: () => inventoryApi.listSubstances(),
  })

  const { data: alerts } = useQuery({
    queryKey: ["inventory-alerts"],
    queryFn: () => inventoryApi.listAlerts(),
  })

  const substanceAlerts = (alerts ?? []).filter((a) => a.item_type === "substance")

  const filtered = useMemo(() => {
    const list = substances ?? []
    if (!search) return list
    const q = search.toLowerCase()
    return list.filter((s) => s.name.toLowerCase().includes(q))
  }, [substances, search])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <FlaskConical className="size-4.5" />
            </span>
            Sustancias
          </h1>
          <p className="text-muted-foreground text-sm">
            Insumos consumibles usados en los procedimientos, con su stock.
          </p>
        </div>
        {canCreate ? <SubstanceDialog mode="create" /> : null}
      </div>

      {substanceAlerts.length > 0 ? (
        <div className="flex items-start gap-2 rounded-md bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p>
            {substanceAlerts.length} sustancia
            {substanceAlerts.length === 1 ? "" : "s"} con stock bajo o agotado:{" "}
            {substanceAlerts.map((a) => a.name).join(", ")}
          </p>
        </div>
      ) : null}

      <div className="flex items-center gap-2">
        <IconInput
          icon={Search}
          placeholder="Buscar por nombre…"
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
        emptyTitle="Aún no hay sustancias registradas"
        emptyDescription="Crea la primera sustancia para llevar su stock."
      />
    </div>
  )
}
