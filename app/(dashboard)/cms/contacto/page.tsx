"use client"

import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import { Mail, Phone, Search, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DataTable } from "@/components/shared/data-table"
import { IconInput } from "@/components/shared/form-fields"
import { ApiError } from "@/lib/api/errors"
import {
  siteApi,
  type ContactLead,
  type ContactLeadStatus,
} from "@/lib/api/site"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

const STATUS_LABEL: Record<ContactLeadStatus, string> = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  descartado: "Descartado",
}

const STATUS_BADGE: Record<ContactLeadStatus, string> = {
  nuevo: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  contactado: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  descartado: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400",
}

function StatusCell({ lead }: { lead: ContactLead }) {
  const queryClient = useQueryClient()
  const { canEdit } = useModulePermissions("contacto")

  const mutation = useMutation({
    mutationFn: (status: ContactLeadStatus) =>
      siteApi.updateContactLead(lead.id, status),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["contact-leads"] })
      toast.success("Estado actualizado")
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo actualizar."
      )
    },
  })

  if (!canEdit) {
    return <Badge className={STATUS_BADGE[lead.status]}>{STATUS_LABEL[lead.status]}</Badge>
  }

  return (
    <Select
      items={STATUS_LABEL}
      value={lead.status}
      onValueChange={(v) => mutation.mutate(v as ContactLeadStatus)}
      disabled={mutation.isPending}
    >
      <SelectTrigger
        size="sm"
        className="w-36"
        onClick={(e) => e.stopPropagation()}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(STATUS_LABEL).map(([value, label]) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

const columns: ColumnDef<ContactLead, unknown>[] = [
  {
    id: "created_at",
    header: "Fecha",
    cell: ({ row }) =>
      new Date(row.original.created_at).toLocaleString("es-PE", {
        dateStyle: "short",
        timeStyle: "short",
      }),
  },
  {
    id: "name",
    header: "Nombre",
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  },
  {
    id: "contact",
    header: "Contacto",
    cell: ({ row }) => (
      <div className="space-y-0.5 text-sm">
        {row.original.phone ? (
          <p className="flex items-center gap-1.5">
            <Phone className="text-muted-foreground size-3.5" />
            {row.original.phone}
          </p>
        ) : null}
        {row.original.email ? (
          <p className="flex items-center gap-1.5">
            <Mail className="text-muted-foreground size-3.5" />
            {row.original.email}
          </p>
        ) : null}
        {!row.original.phone && !row.original.email ? "—" : null}
      </div>
    ),
  },
  {
    id: "message",
    header: "Mensaje",
    cell: ({ row }) => (
      <p className="max-w-md whitespace-normal text-sm">{row.original.message}</p>
    ),
  },
  {
    id: "status",
    header: "Estado",
    cell: ({ row }) => <StatusCell lead={row.original} />,
  },
]

export default function ContactoPage() {
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<ContactLeadStatus | "all">("all")

  const { data: leads, isLoading } = useQuery({
    queryKey: ["contact-leads"],
    queryFn: () => siteApi.listContactLeads(),
  })

  const filtered = useMemo(() => {
    let list = leads ?? []
    if (status !== "all") list = list.filter((l) => l.status === status)
    if (search) {
      const q = search.toLowerCase()
      list = list.filter((l) =>
        `${l.name} ${l.phone ?? ""} ${l.email ?? ""} ${l.message}`
          .toLowerCase()
          .includes(q)
      )
    }
    return list
  }, [leads, search, status])

  const newCount = (leads ?? []).filter((l) => l.status === "nuevo").length
  const hasFilters = search !== "" || status !== "all"

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <Mail className="size-4.5" />
          </span>
          Formulario de contacto
        </h1>
        <p className="text-muted-foreground text-sm">
          Personas que escribieron desde la web pública.
          {newCount > 0 ? ` ${newCount} sin atender.` : ""}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <IconInput
          icon={Search}
          placeholder="Buscar por nombre, contacto o mensaje…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-9 max-w-xs"
        />
        <Select
          items={{ all: "Todos los estados", ...STATUS_LABEL }}
          value={status}
          onValueChange={(v) => setStatus(v as ContactLeadStatus | "all")}
        >
          <SelectTrigger className="w-44">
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
        {hasFilters ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("")
              setStatus("all")
            }}
          >
            <X className="size-4" />
            Limpiar
          </Button>
        ) : null}
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        isLoading={isLoading}
        emptyTitle="Sin mensajes de contacto"
        emptyDescription="Cuando alguien escriba desde la web, aparecerá aquí."
      />
    </div>
  )
}
