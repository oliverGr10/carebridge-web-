"use client"

import { use, useState } from "react"
import { useRouter } from "next/navigation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  ArrowLeft,
  Building2,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash2,
  User,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
import { AppAccessCard } from "@/components/shared/app-access-card"
import { EmptyState } from "@/components/shared/empty-state"
import { NavLink } from "@/components/shared/nav-link"
import { useNavigation } from "@/components/providers/navigation-provider"
import { clientsApi } from "@/lib/api/clients"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"
import { ApiError } from "@/lib/api/errors"

const DOCUMENT_TYPE_LABEL: Record<string, string> = {
  dni: "DNI",
  ce: "Carné de Extranjería",
  pasaporte: "Pasaporte",
}

export default function ClienteDetallePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()
  const { startNavigation } = useNavigation()
  const { canEdit } = useModulePermissions("clientes")
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const { data: client, isLoading } = useQuery({
    queryKey: ["client", id],
    queryFn: () => clientsApi.get(id),
  })

  const deleteMutation = useMutation({
    mutationFn: () => clientsApi.delete(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["clients"] })
      toast.success("Cliente eliminado")
      startNavigation("Volviendo al listado de clientes…")
      router.push("/clientes")
    },
    onError: (error) => {
      setDeleteError(
        error instanceof ApiError
          ? error.message
          : "No se pudo eliminar el cliente."
      )
    },
  })

  if (isLoading || !client) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }

  const isEmpresa = client.client_type === "empresa"

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <NavLink
          href="/clientes"
          className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm"
        >
          <ArrowLeft className="size-4" />
          Volver a Clientes
        </NavLink>
        <div className="flex gap-2">
          <Button
            variant="outline"
            render={<NavLink href={`/clientes/${id}/editar`} />}
            nativeButton={false}
          >
            <Pencil className="size-4" />
            Editar
          </Button>
          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="destructive" />}>
              <Trash2 className="size-4" />
              Eliminar
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar a {client.display_name}?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción desactiva al cliente (baja lógica). Podrás
                  recuperarlo más adelante desde el backend si es necesario.
                </AlertDialogDescription>
              </AlertDialogHeader>
              {deleteError ? (
                <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {deleteError}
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
                  {deleteMutation.isPending ? (
                    <Loader2 className="animate-spin" />
                  ) : null}
                  Eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="bg-primary text-primary-foreground flex size-11 items-center justify-center rounded-full">
          {isEmpresa ? <Building2 className="size-5" /> : <User className="size-5" />}
        </div>
        <div>
          <h1 className="text-2xl font-semibold">{client.display_name}</h1>
          <div className="flex items-center gap-2">
            <Badge variant="outline">
              {isEmpresa ? "Empresa" : "Persona Natural"}
            </Badge>
            {client.is_active ? (
              <Badge className="bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-400/25">
                Activo
              </Badge>
            ) : (
              <Badge variant="secondary">Inactivo</Badge>
            )}
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información de contacto</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-2 text-sm">
            <Mail className="text-muted-foreground size-4" />
            {client.email}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Phone className="text-muted-foreground size-4" />
            {client.phone}
            {client.landline ? ` · Fijo: ${client.landline}` : ""}
          </div>
          <div className="flex items-start gap-2 text-sm sm:col-span-2">
            <MapPin className="text-muted-foreground mt-0.5 size-4 shrink-0" />
            <span>
              {client.address}
              {client.address_reference ? ` (${client.address_reference})` : ""}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            {isEmpresa ? "Datos de la empresa" : "Datos personales"}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {isEmpresa ? (
            <>
              <Field label="RUC" value={client.ruc} />
              <Field label="Razón social" value={client.business_name} />
              <Field
                label="Representante legal"
                value={
                  client.legal_rep_first_name
                    ? `${client.legal_rep_first_name} ${client.legal_rep_last_name}`
                    : null
                }
              />
              <Field
                label="Encargado"
                value={
                  client.manager_first_name
                    ? `${client.manager_first_name} ${client.manager_last_name}`
                    : null
                }
              />
            </>
          ) : (
            <>
              <Field
                label="Documento"
                value={
                  client.document_type
                    ? `${DOCUMENT_TYPE_LABEL[client.document_type]} ${client.document_number}`
                    : null
                }
              />
              <Field
                label="Género"
                value={client.gender === "femenino" ? "Femenino" : "Masculino"}
              />
              <Field label="Fecha de nacimiento" value={client.birth_date} />
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pacientes ({client.patients.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {client.patients.length === 0 ? (
            <EmptyState
              title="Sin pacientes registrados"
              description="Este cliente todavía no tiene pacientes asociados."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Documento</TableHead>
                  <TableHead>Teléfono</TableHead>
                  <TableHead>Género</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {client.patients.map((patient) => (
                  <TableRow key={patient.id}>
                    <TableCell className="font-medium">
                      {patient.first_name} {patient.last_name}
                    </TableCell>
                    <TableCell>
                      {DOCUMENT_TYPE_LABEL[patient.document_type]}{" "}
                      {patient.document_number}
                    </TableCell>
                    <TableCell>{patient.phone}</TableCell>
                    <TableCell>
                      {patient.gender === "femenino" ? "Femenino" : "Masculino"}
                    </TableCell>
                    <TableCell>
                      {patient.is_active ? (
                        <Badge className="bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-400/25">
                          Activo
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Inactivo</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <AppAccessCard
        email={client.email}
        generate={() => clientsApi.generateCredentials(client.id)}
        canEdit={canEdit}
      />
    </div>
  )
}

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="text-sm font-medium">{value ?? "—"}</p>
    </div>
  )
}
