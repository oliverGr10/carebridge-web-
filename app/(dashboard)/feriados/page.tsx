"use client"

import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import {
  CalendarHeart,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Trash2,
} from "lucide-react"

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
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { DataTable } from "@/components/shared/data-table"
import { HolidayDialog } from "@/components/modules/holidays/holiday-dialog"
import { SHIFT_LABEL } from "@/components/modules/staff/shift-legend"
import { holidaysApi, type Holiday } from "@/lib/api/holidays"
import { ApiError } from "@/lib/api/errors"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

function DeleteButton({ holiday }: { holiday: Holiday }) {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)

  const mutation = useMutation({
    mutationFn: () => holidaysApi.delete(holiday.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["holidays"] })
      toast.success("Feriado eliminado")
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
          <AlertDialogTitle>¿Eliminar &quot;{holiday.name}&quot;?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción no se puede deshacer.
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

const columns: ColumnDef<Holiday, unknown>[] = [
  {
    id: "date",
    header: "Fecha",
    cell: ({ row }) =>
      new Date(row.original.date + "T00:00:00").toLocaleDateString("es-PE"),
  },
  { id: "name", header: "Nombre", accessorFn: (h) => h.name },
  {
    id: "percentage_client",
    header: "Recargo cliente",
    cell: ({ row }) => `${row.original.percentage_client}%`,
  },
  {
    id: "percentage_staff",
    header: "Recargo personal",
    cell: ({ row }) => `${row.original.percentage_staff}%`,
  },
  {
    id: "shift",
    header: "Turno",
    cell: ({ row }) => (
      <Badge variant="outline">{SHIFT_LABEL[row.original.shift]}</Badge>
    ),
  },
  {
    id: "status",
    header: "Estado",
    cell: ({ row }) =>
      row.original.is_active ? (
        <Badge className="bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-400/25">
          Activo
        </Badge>
      ) : (
        <Badge variant="secondary">Inactivo</Badge>
      ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <HolidayRowActions holiday={row.original} />,
  },
]

function HolidayRowActions({ holiday }: { holiday: Holiday }) {
  const { canEdit, canDelete } = useModulePermissions("feriados")
  return (
    <div className="flex justify-end gap-1">
      {canEdit ? (
        <Tooltip>
          <HolidayDialog
            mode="edit"
            holiday={holiday}
            trigger={
              <TooltipTrigger render={<Button variant="ghost" size="icon-sm" />}>
                <Pencil className="size-3.5" />
              </TooltipTrigger>
            }
          />
          <TooltipContent side="top">Editar</TooltipContent>
        </Tooltip>
      ) : null}
      {canDelete ? <DeleteButton holiday={holiday} /> : null}
    </div>
  )
}

export default function FeriadosPage() {
  const { canCreate } = useModulePermissions("feriados")
  const [year, setYear] = useState(new Date().getFullYear())

  const { data: holidays, isLoading } = useQuery({
    queryKey: ["holidays", year],
    queryFn: () => holidaysApi.list(year),
  })

  const sorted = [...(holidays ?? [])].sort((a, b) => a.date.localeCompare(b.date))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <CalendarHeart className="size-4.5" />
            </span>
            Feriados
          </h1>
          <p className="text-muted-foreground text-sm">
            Fechas con recargo especial para clientes y personal.
          </p>
        </div>
        {canCreate ? <HolidayDialog mode="create" /> : null}
      </div>

      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon-sm" onClick={() => setYear((y) => y - 1)}>
          <ChevronLeft className="size-4" />
        </Button>
        <p className="w-16 text-center text-sm font-medium">{year}</p>
        <Button variant="outline" size="icon-sm" onClick={() => setYear((y) => y + 1)}>
          <ChevronRight className="size-4" />
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={sorted}
        isLoading={isLoading}
        emptyTitle="Sin feriados registrados este año"
        emptyDescription="Agrega el primer feriado para este año."
      />
    </div>
  )
}
