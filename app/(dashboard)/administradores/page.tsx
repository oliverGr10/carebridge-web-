"use client"

import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import {
  Eye,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DataTable } from "@/components/shared/data-table"
import { DataTablePagination } from "@/components/shared/data-table-pagination"
import { IconInput } from "@/components/shared/form-fields"
import { NavLink } from "@/components/shared/nav-link"
import { ApiError } from "@/lib/api/errors"
import { adminsApi, type Admin } from "@/lib/api/admins"
import { useSessionStore } from "@/lib/store/session"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

function RowActions({ admin }: { admin: Admin }) {
  const queryClient = useQueryClient()
  const currentAdminId = useSessionStore((s) => s.admin?.id)
  const { canEdit, canDelete } = useModulePermissions("administradores")
  const isSelf = admin.id === currentAdminId
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const deleteMutation = useMutation({
    mutationFn: () => adminsApi.delete(admin.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admins"] })
      toast.success(`${admin.first_name} ${admin.last_name} eliminado`)
      setConfirmOpen(false)
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : "No se pudo eliminar.")
    },
  })

  return (
    <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <MoreHorizontal className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem render={<NavLink href={`/administradores/${admin.id}`} />}>
            <Eye />
            Ver detalle
          </DropdownMenuItem>
          {canEdit ? (
            <DropdownMenuItem
              render={<NavLink href={`/administradores/${admin.id}/editar`} />}
            >
              <Pencil />
              Editar
            </DropdownMenuItem>
          ) : null}
          {canDelete ? <DropdownMenuSeparator /> : null}
          {!canDelete ? null : isSelf ? (
            <Tooltip>
              <TooltipTrigger render={<div />}>
                <DropdownMenuItem disabled variant="destructive">
                  <Trash2 />
                  Eliminar
                </DropdownMenuItem>
              </TooltipTrigger>
              <TooltipContent side="left">
                No puedes eliminar tu propia cuenta
              </TooltipContent>
            </Tooltip>
          ) : (
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setConfirmOpen(true)}
            >
              <Trash2 />
              Eliminar
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            ¿Eliminar a {admin.first_name} {admin.last_name}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción desactiva al administrador (baja lógica).
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error ? (
          <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault()
              deleteMutation.mutate()
            }}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? <Loader2 className="animate-spin" /> : null}
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

const columns: ColumnDef<Admin, unknown>[] = [
  {
    id: "name",
    header: "Nombre",
    cell: ({ row }) => (
      <NavLink
        href={`/administradores/${row.original.id}`}
        className="font-medium hover:underline"
      >
        {row.original.first_name} {row.original.last_name}
      </NavLink>
    ),
  },
  {
    accessorKey: "email",
    header: "Correo",
  },
  {
    accessorKey: "is_active",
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
    id: "last_login_at",
    header: "Último acceso",
    cell: ({ row }) =>
      row.original.last_login_at
        ? new Date(row.original.last_login_at).toLocaleString("es-PE")
        : "—",
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <div className="flex justify-end">
        <RowActions admin={row.original} />
      </div>
    ),
  },
]

export default function AdministradoresPage() {
  const { canCreate } = useModulePermissions("administradores")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [search, setSearch] = useState("")
  const [isActive, setIsActive] = useState<"all" | "active" | "inactive">("all")

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admins"],
    queryFn: () => adminsApi.list(),
  })

  const filtered = useMemo(() => {
    const list = data ?? []
    return list.filter((admin) => {
      if (isActive === "active" && !admin.is_active) return false
      if (isActive === "inactive" && admin.is_active) return false
      if (search) {
        const q = search.toLowerCase()
        const haystack = `${admin.first_name} ${admin.last_name} ${admin.email}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [data, search, isActive])

  const total = filtered.length
  const paginated = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize]
  )

  const hasFilters = search !== "" || isActive !== "all"

  function clearFilters() {
    setSearch("")
    setIsActive("all")
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <ShieldCheck className="size-4.5" />
            </span>
            Administradores
          </h1>
          <p className="text-muted-foreground text-sm">
            Cuentas con acceso al backoffice y sus permisos por módulo.
          </p>
        </div>
        {canCreate ? (
          <Button
            render={<NavLink href="/administradores/crear" />}
            nativeButton={false}
            className="gap-1.5"
          >
            <Plus className="size-4" />
            Crear Administrador
          </Button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <IconInput
          icon={Search}
          placeholder="Buscar por nombre o correo…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
          className="h-9 max-w-xs"
        />
        <Select
          items={{
            all: "Todos los estados",
            active: "Activo",
            inactive: "Inactivo",
          }}
          value={isActive}
          onValueChange={(v) => {
            setIsActive(v as "all" | "active" | "inactive")
            setPage(1)
          }}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            <SelectItem value="active">Activo</SelectItem>
            <SelectItem value="inactive">Inactivo</SelectItem>
          </SelectContent>
        </Select>
        {hasFilters ? (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X className="size-4" />
            Limpiar
          </Button>
        ) : null}
      </div>

      {isError ? (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          No se pudo cargar la lista de administradores. Intenta de nuevo.
        </p>
      ) : (
        <>
          <DataTable
            columns={columns}
            data={paginated}
            isLoading={isLoading}
            emptyTitle="Aún no hay administradores registrados"
            emptyDescription="Cuando se cree un administrador, aparecerá aquí."
          />
          <DataTablePagination
            page={page}
            pageSize={pageSize}
            total={total}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size)
              setPage(1)
            }}
          />
        </>
      )}
    </div>
  )
}
