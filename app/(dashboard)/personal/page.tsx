"use client"

import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import {
  CalendarClock,
  ClipboardList,
  Eye,
  FileSpreadsheet,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Settings,
  Power,
  Trash2,
  UserCog,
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
  staffApi,
  type Profession,
  type Staff,
  type StaffLevel,
} from "@/lib/api/staff"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

const PROFESSION_LABEL: Record<Profession, string> = {
  enfermera: "Enfermera",
  tecnico: "Técnico",
}

const LEVEL_LABEL: Record<StaffLevel, string> = {
  nivel_1: "Nivel 1",
  nivel_2: "Nivel 2",
  nivel_3: "Nivel 3",
}

function RowActions({ staff }: { staff: Staff }) {
  const queryClient = useQueryClient()
  const { canEdit, canDelete } = useModulePermissions("personal")
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const deleteMutation = useMutation({
    mutationFn: () => staffApi.delete(staff.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["staff"] })
      toast.success(`${staff.first_name} ${staff.last_name} eliminado`)
      setConfirmOpen(false)
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : "No se pudo eliminar.")
    },
  })

  const toggleActiveMutation = useMutation({
    mutationFn: () => staffApi.update(staff.id, { is_active: !staff.is_active }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["staff"] })
      toast.success(
        staff.is_active
          ? `${staff.first_name} ${staff.last_name} deshabilitado`
          : `${staff.first_name} ${staff.last_name} activado`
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
          <DropdownMenuItem render={<NavLink href={`/personal/${staff.id}`} />}>
            <Eye />
            Ver detalle
          </DropdownMenuItem>
          {canEdit ? (
            <DropdownMenuItem
              render={<NavLink href={`/personal/${staff.id}/editar`} />}
            >
              <Pencil />
              Editar
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            render={
              <NavLink
                href={`/ordenes?staff_id=${staff.id}&staff_name=${encodeURIComponent(
                  `${staff.first_name} ${staff.last_name}`
                )}`}
              />
            }
          >
            <ClipboardList />
            Órdenes de Servicio
          </DropdownMenuItem>
          <DropdownMenuItem
            render={<NavLink href={`/personal/${staff.id}/disponibilidad`} />}
          >
            <CalendarClock />
            Disponibilidad
          </DropdownMenuItem>
          <DropdownMenuItem
            render={<NavLink href={`/personal/${staff.id}/planilla`} />}
          >
            <FileSpreadsheet />
            Ver Planilla
          </DropdownMenuItem>
          <DropdownMenuItem
            render={<NavLink href={`/personal/${staff.id}/tarifas`} />}
          >
            <Settings />
            Tarifas
          </DropdownMenuItem>
          {canEdit || canDelete ? <DropdownMenuSeparator /> : null}
          {canEdit ? (
            <DropdownMenuItem
              onClick={() => toggleActiveMutation.mutate()}
              disabled={toggleActiveMutation.isPending}
            >
              <Power />
              {staff.is_active ? "Deshabilitar" : "Activar"}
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
          <AlertDialogTitle>
            ¿Eliminar a {staff.first_name} {staff.last_name}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción desactiva al colaborador (baja lógica).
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

const columns: ColumnDef<Staff, unknown>[] = [
  {
    id: "name",
    header: "Nombre",
    cell: ({ row }) => (
      <NavLink
        href={`/personal/${row.original.id}`}
        className="font-medium hover:underline"
      >
        {row.original.first_name} {row.original.last_name}
      </NavLink>
    ),
  },
  {
    accessorKey: "profession",
    header: "Profesión",
    cell: ({ row }) => (
      <Badge variant="outline">{PROFESSION_LABEL[row.original.profession]}</Badge>
    ),
  },
  {
    id: "levels",
    header: "Niveles",
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1">
        {row.original.levels.map((level) => (
          <Badge key={level} variant="outline">
            {LEVEL_LABEL[level]}
          </Badge>
        ))}
      </div>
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
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <div className="flex justify-end">
        <RowActions staff={row.original} />
      </div>
    ),
  },
]

export default function PersonalPage() {
  const { canCreate } = useModulePermissions("personal")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [search, setSearch] = useState("")
  const [profession, setProfession] = useState<Profession | "all">("all")
  const [isActive, setIsActive] = useState<"all" | "active" | "inactive">("all")

  const { data, isLoading, isError } = useQuery({
    queryKey: ["staff", { page, pageSize, search, profession, isActive }],
    queryFn: () =>
      staffApi.list({
        page,
        page_size: pageSize,
        search: search || undefined,
        profession: profession === "all" ? undefined : profession,
        is_active: isActive === "all" ? undefined : isActive === "active",
      }),
  })

  const hasFilters = search !== "" || profession !== "all" || isActive !== "all"

  function clearFilters() {
    setSearch("")
    setProfession("all")
    setIsActive("all")
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <UserCog className="size-4.5" />
            </span>
            Personal
          </h1>
          <p className="text-muted-foreground text-sm">
            Enfermeras y técnicos que prestan servicios en NurseConnect.
          </p>
        </div>
        {canCreate ? (
          <Button
            render={<NavLink href="/personal/crear" />}
            nativeButton={false}
            className="gap-1.5"
          >
            <Plus className="size-4" />
            Crear Personal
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
            all: "Todas las profesiones",
            enfermera: "Enfermera",
            tecnico: "Técnico",
          }}
          value={profession}
          onValueChange={(v) => {
            setProfession(v as Profession | "all")
            setPage(1)
          }}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Profesión" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las profesiones</SelectItem>
            <SelectItem value="enfermera">Enfermera</SelectItem>
            <SelectItem value="tecnico">Técnico</SelectItem>
          </SelectContent>
        </Select>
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
          No se pudo cargar la lista de personal. Intenta de nuevo.
        </p>
      ) : (
        <>
          <DataTable
            columns={columns}
            data={data?.items ?? []}
            isLoading={isLoading}
            emptyTitle="Aún no hay personal registrado"
            emptyDescription="Cuando se registre un colaborador, aparecerá aquí."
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
