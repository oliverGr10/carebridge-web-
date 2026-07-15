"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { Bell, ClipboardList, Eye, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DataTable } from "@/components/shared/data-table"
import { DataTablePagination } from "@/components/shared/data-table-pagination"
import { NavLink } from "@/components/shared/nav-link"
import { NotificationDialog } from "@/components/modules/notifications/notification-dialog"
import {
  notificationsApi,
  type Notification,
  type NotificationOrigin,
} from "@/lib/api/notifications"
import {
  TYPE_LABEL,
  ORIGIN_LABEL,
  NotificationTypeBadge,
  NotificationChannelBadge,
} from "@/components/modules/notifications/notification-type"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

const columns: ColumnDef<Notification, unknown>[] = [
  {
    id: "created_at",
    header: "Fecha",
    cell: ({ row }) =>
      new Date(row.original.created_at).toLocaleString("es-PE"),
  },
  {
    id: "title",
    header: "Título",
    cell: ({ row }) => (
      <NavLink
        href={`/notificaciones/${row.original.id}`}
        className="font-medium hover:underline"
      >
        {row.original.title}
      </NavLink>
    ),
  },
  {
    id: "message",
    header: "Mensaje",
    cell: ({ row }) => (
      <span className="text-muted-foreground line-clamp-1 max-w-xs">
        {row.original.message}
      </span>
    ),
  },
  {
    id: "type",
    header: "Tipo",
    cell: ({ row }) => (
      <NotificationTypeBadge
        type={row.original.type}
        audience={row.original.audience}
      />
    ),
  },
  {
    id: "related_order",
    header: "Orden relacionada",
    cell: ({ row }) =>
      row.original.related_order_id ? (
        <NavLink
          href={`/ordenes/${row.original.related_order_id}`}
          className="inline-flex items-center gap-1.5 rounded-md bg-blue-500/10 px-2 py-1 text-sm font-medium text-blue-600 hover:bg-blue-500/15 dark:text-blue-400"
        >
          <ClipboardList className="size-3.5" />
          Ver orden
        </NavLink>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    id: "origin",
    header: "Canal",
    cell: ({ row }) => (
      <NotificationChannelBadge type={row.original.type} origin={row.original.origin} />
    ),
  },
  {
    id: "recipients",
    header: "Enviados",
    cell: ({ row }) => row.original.recipients_count,
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <div className="flex justify-end">
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:bg-primary/10 hover:text-primary"
          render={<NavLink href={`/notificaciones/${row.original.id}`} />}
          nativeButton={false}
        >
          <Eye className="size-4" />
        </Button>
      </div>
    ),
  },
]

export default function NotificacionesPage() {
  const { canCreate } = useModulePermissions("notificaciones")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [origin, setOrigin] = useState<NotificationOrigin | "all">("all")
  const [type, setType] = useState<string>("all")

  const { data, isLoading, isError } = useQuery({
    queryKey: ["notifications", { page, pageSize, origin, type }],
    queryFn: () =>
      notificationsApi.list({
        page,
        page_size: pageSize,
        origin: origin === "all" ? undefined : origin,
        type: type === "all" ? undefined : type,
      }),
  })

  const hasFilters = origin !== "all" || type !== "all"
  function clearFilters() {
    setOrigin("all")
    setType("all")
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Bell className="size-4.5" />
            </span>
            Notificaciones
          </h1>
          <p className="text-muted-foreground text-sm">
            Avisos enviados a clientes y personal, y notificaciones del sistema.
          </p>
        </div>
        {canCreate ? <NotificationDialog /> : null}
      </div>

      <div className="flex items-center gap-2">
        <Select
          items={{ all: "Todos los orígenes", ...ORIGIN_LABEL }}
          value={origin}
          onValueChange={(v) => {
            setOrigin(v as NotificationOrigin | "all")
            setPage(1)
          }}
        >
          <SelectTrigger className="w-48">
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
          items={{ all: "Todos los tipos", ...TYPE_LABEL }}
          value={type}
          onValueChange={(v) => {
            setType(v as string)
            setPage(1)
          }}
        >
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            {Object.entries(TYPE_LABEL).map(([value, label]) => (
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
          No se pudieron cargar las notificaciones. Intenta de nuevo.
        </p>
      ) : (
        <>
          <DataTable
            columns={columns}
            data={data?.items ?? []}
            isLoading={isLoading}
            emptyTitle="Aún no hay notificaciones"
            emptyDescription="Cuando se envíe una notificación, aparecerá aquí."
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
