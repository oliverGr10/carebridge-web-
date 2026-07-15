"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { ClipboardCheck, Plus, Search, X } from "lucide-react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/shared/data-table"
import { DataTablePagination } from "@/components/shared/data-table-pagination"
import { IconInput } from "@/components/shared/form-fields"
import { NavLink } from "@/components/shared/nav-link"
import { OrderStatusBadge } from "@/components/modules/orders/order-status"
import { OrderRowActions } from "@/components/modules/orders/order-row-actions"
import {
  ordersApi,
  type Order,
  type OrderOrigin,
  type OrderStatus,
} from "@/lib/api/orders"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

const STATUS_LABEL: Record<OrderStatus, string> = {
  pendiente: "Pendiente",
  pendiente_asignar_manualmente: "Pendiente (asignar manual)",
  asignado: "Asignado",
  completado: "Completado",
  cancelado: "Cancelado",
  rechazado: "Rechazado",
}

const ORIGIN_LABEL: Record<OrderOrigin, string> = {
  app: "App",
  web: "Web",
  backoffice: "Backoffice",
}

const LEVEL_LABEL: Record<string, string> = {
  nivel_1: "Nivel 1",
  nivel_2: "Nivel 2",
  nivel_3: "Nivel 3",
}

const columns: ColumnDef<Order, unknown>[] = [
  {
    id: "order_number",
    header: "N.º",
    cell: ({ row }) => (
      <NavLink
        href={`/ordenes/${row.original.id}`}
        className="font-medium hover:underline"
      >
        #{row.original.order_number}
      </NavLink>
    ),
  },
  {
    id: "created_at",
    header: "Fecha",
    cell: ({ row }) =>
      new Date(row.original.created_at).toLocaleDateString("es-PE"),
  },
  { id: "patient_name", header: "Paciente", accessorFn: (o) => o.patient_name },
  { id: "client_name", header: "Cliente", accessorFn: (o) => o.client_name },
  {
    id: "service",
    header: "Servicio",
    cell: ({ row }) =>
      row.original.service_name ? (
        <div>
          <p>{row.original.service_name}</p>
          {row.original.service_type_name ? (
            <p className="text-muted-foreground text-xs">
              {row.original.service_type_name}
            </p>
          ) : null}
        </div>
      ) : (
        "—"
      ),
  },
  {
    id: "assigned_staff",
    header: "Personal encargado",
    cell: ({ row }) => {
      const names = row.original.assigned_staff_names
      if (!names || names.length === 0) {
        return <span className="text-muted-foreground">Sin asignar</span>
      }
      return names.join(", ")
    },
  },
  {
    id: "total",
    header: "Total",
    cell: ({ row }) => `S/ ${row.original.total.toFixed(2)}`,
  },
  {
    id: "origin",
    header: "Origen",
    cell: ({ row }) => ORIGIN_LABEL[row.original.origin],
  },
  {
    id: "status",
    header: "Estado",
    cell: ({ row }) => <OrderStatusBadge status={row.original.status} />,
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <OrderRowActions order={row.original} />,
  },
]

export default function OrdenesPage() {
  const { canCreate } = useModulePermissions("ordenes_servicio")
  const searchParams = useSearchParams()
  const staffId = searchParams.get("staff_id") ?? undefined
  const staffName = searchParams.get("staff_name") ?? undefined
  const clientId = searchParams.get("client_id") ?? undefined
  const clientName = searchParams.get("client_name") ?? undefined

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<OrderStatus | "all">("all")
  const [origin, setOrigin] = useState<OrderOrigin | "all">("all")
  const [level, setLevel] = useState<string>("all")

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "orders",
      { page, pageSize, search, status, origin, level, staffId, clientId },
    ],
    queryFn: () =>
      ordersApi.list({
        page,
        page_size: pageSize,
        search: search || undefined,
        status: status === "all" ? undefined : status,
        origin: origin === "all" ? undefined : origin,
        level: level === "all" ? undefined : (level as "nivel_1"),
        staff_id: staffId,
        client_id: clientId,
      }),
  })

  const hasFilters =
    search !== "" || status !== "all" || origin !== "all" || level !== "all"

  function clearFilters() {
    setSearch("")
    setStatus("all")
    setOrigin("all")
    setLevel("all")
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <ClipboardCheck className="size-4.5" />
            </span>
            Órdenes de Servicio
          </h1>
          <p className="text-muted-foreground text-sm">
            Seguimiento de órdenes, asignación de personal y estados.
          </p>
        </div>
        {canCreate ? (
          <Button render={<NavLink href="/ordenes/nueva" />} nativeButton={false}>
            <Plus className="size-4" />
            Nueva orden
          </Button>
        ) : null}
      </div>

      {staffId || clientId ? (
        <div className="bg-muted flex items-center justify-between rounded-md px-3 py-2 text-sm">
          <span>
            Mostrando solo las órdenes de{" "}
            <strong>
              {staffId
                ? (staffName ?? "este colaborador")
                : (clientName ?? "este cliente")}
            </strong>
          </span>
          <Button
            variant="ghost"
            size="sm"
            render={<NavLink href="/ordenes" />}
            nativeButton={false}
          >
            <X className="size-4" />
            Quitar filtro
          </Button>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <IconInput
          icon={Search}
          placeholder="Buscar por cliente o paciente…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
          className="h-9 max-w-xs"
        />
        <Select
          items={{ all: "Todos los estados", ...STATUS_LABEL }}
          value={status}
          onValueChange={(v) => {
            setStatus(v as OrderStatus | "all")
            setPage(1)
          }}
        >
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            {Object.entries(STATUS_LABEL).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          items={{ all: "Todos los orígenes", ...ORIGIN_LABEL }}
          value={origin}
          onValueChange={(v) => {
            setOrigin(v as OrderOrigin | "all")
            setPage(1)
          }}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Origen" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los orígenes</SelectItem>
            {Object.entries(ORIGIN_LABEL).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          items={{ all: "Todos los niveles", ...LEVEL_LABEL }}
          value={level}
          onValueChange={(v) => {
            setLevel(v as string)
            setPage(1)
          }}
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Nivel" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los niveles</SelectItem>
            {Object.entries(LEVEL_LABEL).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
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
          No se pudo cargar la lista de órdenes. Intenta de nuevo.
        </p>
      ) : (
        <>
          <DataTable
            columns={columns}
            data={data?.items ?? []}
            isLoading={isLoading}
            emptyTitle="Aún no hay órdenes de servicio"
            emptyDescription="Cuando se registre una orden, aparecerá aquí."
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
