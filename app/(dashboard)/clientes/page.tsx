"use client"

import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import {
  Building2,
  ClipboardList,
  Eye,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Power,
  Search,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/shared/status-badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import {
  clientsApi,
  type Client,
  type ClientOrigin,
  type ClientType,
} from "@/lib/api/clients"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

const CLIENT_TYPE_LABEL: Record<ClientType, string> = {
  empresa: "Empresa",
  persona_natural: "Persona Natural",
}

const ORIGIN_LABEL: Record<ClientOrigin, string> = {
  app: "App",
  web: "Web",
  backoffice: "Backoffice",
}

function RowActions({ client }: { client: Client }) {
  const queryClient = useQueryClient()
  const { canEdit, canDelete } = useModulePermissions("clientes")
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const deleteMutation = useMutation({
    mutationFn: () => clientsApi.delete(client.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["clients"] })
      toast.success(`${client.display_name} eliminado`)
      setConfirmOpen(false)
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : "No se pudo eliminar.")
    },
  })

  const toggleActiveMutation = useMutation({
    mutationFn: () => clientsApi.update(client.id, { is_active: !client.is_active }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["clients"] })
      toast.success(
        client.is_active
          ? `${client.display_name} deshabilitado`
          : `${client.display_name} activado`
      )
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "No se pudo cambiar el estado."
      )
    },
  })

  return (
    <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <MoreHorizontal className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem render={<NavLink href={`/clientes/${client.id}`} />}>
            <Eye />
            Ver detalle
          </DropdownMenuItem>
          {canEdit ? (
            <DropdownMenuItem
              render={<NavLink href={`/clientes/${client.id}/editar`} />}
            >
              <Pencil />
              Editar
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem
            render={
              <NavLink
                href={`/ordenes?client_id=${client.id}&client_name=${encodeURIComponent(
                  client.display_name
                )}`}
              />
            }
          >
            <ClipboardList />
            Mis Servicios
          </DropdownMenuItem>
          {canEdit ? (
            <DropdownMenuItem
              onClick={() => toggleActiveMutation.mutate()}
              disabled={toggleActiveMutation.isPending}
            >
              <Power />
              {client.is_active ? "Deshabilitar" : "Activar"}
            </DropdownMenuItem>
          ) : null}
          {canDelete ? (
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setConfirmOpen(true)}
            >
              <Trash2 />
              Eliminar
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar a {client.display_name}?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción desactiva al cliente (baja lógica).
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

const columns: ColumnDef<Client, unknown>[] = [
  {
    accessorKey: "display_name",
    header: "Nombre",
    cell: ({ row }) => (
      <NavLink
        href={`/clientes/${row.original.id}`}
        className="font-medium hover:underline"
      >
        {row.original.display_name}
      </NavLink>
    ),
  },
  {
    accessorKey: "client_type",
    header: "Tipo",
    cell: ({ row }) => (
      <Badge variant="outline">
        {CLIENT_TYPE_LABEL[row.original.client_type]}
      </Badge>
    ),
  },
  {
    accessorKey: "email",
    header: "Correo",
  },
  {
    accessorKey: "phone",
    header: "Teléfono",
  },
  {
    accessorKey: "origin",
    header: "Origen",
    cell: ({ row }) => (
      <Badge variant="outline">{ORIGIN_LABEL[row.original.origin]}</Badge>
    ),
  },
  {
    accessorKey: "created_at",
    header: "Fecha de registro",
    cell: ({ row }) =>
      new Date(row.original.created_at).toLocaleDateString("es-PE"),
  },
  {
    accessorKey: "is_active",
    header: "Estado",
    cell: ({ row }) =>
      row.original.is_active ? (
        <StatusBadge status="active" label="Activo" />
      ) : (
        <StatusBadge status="inactive" label="Inactivo" />
      ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <div className="flex justify-end">
        <RowActions client={row.original} />
      </div>
    ),
  },
]

export default function ClientesPage() {
  const { canCreate } = useModulePermissions("clientes")
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [clientType, setClientType] = useState<ClientType | "all">("all")
  const [origin, setOrigin] = useState<ClientOrigin | "all">("all")
  const [pageSize, setPageSize] = useState(10)

  const { data, isLoading, isError } = useQuery({
    queryKey: ["clients", { page, pageSize, search, clientType, origin }],
    queryFn: () =>
      clientsApi.list({
        page,
        page_size: pageSize,
        search: search || undefined,
        client_type: clientType === "all" ? undefined : clientType,
        origin: origin === "all" ? undefined : origin,
      }),
  })

  const hasFilters = search !== "" || clientType !== "all" || origin !== "all"

  function clearFilters() {
    setSearch("")
    setClientType("all")
    setOrigin("all")
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Building2 className="size-4.5" />
            </span>
            Clientes
          </h1>
          <p className="text-muted-foreground text-sm">
            Empresas y personas naturales registradas en NurseConnect.
          </p>
        </div>
        {canCreate ? (
          <Button
            render={<NavLink href="/clientes/crear" />}
            nativeButton={false}
            className="gap-1.5"
          >
            <Plus className="size-4" />
            Crear Cliente
          </Button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <IconInput
          icon={Search}
          placeholder="Buscar por nombre, email, documento…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
          className="h-9 max-w-xs"
        />
        <Select
          items={{
            all: "Todos los tipos",
            empresa: "Empresa",
            persona_natural: "Persona Natural",
          }}
          value={clientType}
          onValueChange={(v) => {
            setClientType(v as ClientType | "all")
            setPage(1)
          }}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            <SelectItem value="empresa">Empresa</SelectItem>
            <SelectItem value="persona_natural">Persona Natural</SelectItem>
          </SelectContent>
        </Select>
        <Select
          items={{
            all: "Todos los orígenes",
            app: "App",
            web: "Web",
            backoffice: "Backoffice",
          }}
          value={origin}
          onValueChange={(v) => {
            setOrigin(v as ClientOrigin | "all")
            setPage(1)
          }}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Origen" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los orígenes</SelectItem>
            <SelectItem value="app">App</SelectItem>
            <SelectItem value="web">Web</SelectItem>
            <SelectItem value="backoffice">Backoffice</SelectItem>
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
          No se pudo cargar la lista de clientes. Intenta de nuevo.
        </p>
      ) : (
        <>
          <DataTable
            columns={columns}
            data={data?.items ?? []}
            isLoading={isLoading}
            emptyTitle="Aún no hay clientes"
            emptyDescription="Cuando se registre un cliente, aparecerá aquí."
          />
          <DataTablePagination
            page={data?.page ?? page}
            pageSize={data?.page_size ?? pageSize}
            total={data?.total ?? 0}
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
