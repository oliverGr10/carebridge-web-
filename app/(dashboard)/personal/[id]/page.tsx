"use client"

import { use, useState } from "react"
import { useRouter } from "next/navigation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  ArrowLeft,
  CalendarClock,
  ClipboardList,
  DollarSign,
  FileSpreadsheet,
  Landmark,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash2,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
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
import { MaskedField } from "@/components/shared/masked-field"
import { NavLink } from "@/components/shared/nav-link"
import { useNavigation } from "@/components/providers/navigation-provider"
import { staffApi } from "@/lib/api/staff"
import { ApiError } from "@/lib/api/errors"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

const PROFESSION_LABEL: Record<string, string> = {
  enfermera: "Enfermera",
  tecnico: "Técnico",
}

const LEVEL_LABEL: Record<string, string> = {
  nivel_1: "Nivel 1",
  nivel_2: "Nivel 2",
  nivel_3: "Nivel 3",
}

const DOCUMENT_TYPE_LABEL: Record<string, string> = {
  dni: "DNI",
  ce: "Carné de Extranjería",
  pasaporte: "Pasaporte",
}

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="text-sm font-medium">{value ?? "—"}</p>
    </div>
  )
}

export default function PersonalDetallePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()
  const { startNavigation } = useNavigation()
  const { canEdit, canDelete } = useModulePermissions("personal")
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const { data: staff, isLoading } = useQuery({
    queryKey: ["staff-detail", id],
    queryFn: () => staffApi.get(id),
  })

  const deleteMutation = useMutation({
    mutationFn: () => staffApi.delete(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["staff"] })
      toast.success("Personal eliminado")
      startNavigation("Volviendo al listado de personal…")
      router.push("/personal")
    },
    onError: (error) => {
      setDeleteError(
        error instanceof ApiError ? error.message : "No se pudo eliminar."
      )
    },
  })

  if (isLoading || !staff) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <NavLink
          href="/personal"
          className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm"
        >
          <ArrowLeft className="size-4" />
          Volver a Personal
        </NavLink>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            render={
              <NavLink
                href={`/ordenes?staff_id=${id}&staff_name=${encodeURIComponent(
                  `${staff.first_name} ${staff.last_name}`
                )}`}
              />
            }
            nativeButton={false}
          >
            <ClipboardList className="size-4" />
            Órdenes de Servicio
          </Button>
          <Button
            variant="outline"
            render={<NavLink href={`/personal/${id}/disponibilidad`} />}
            nativeButton={false}
          >
            <CalendarClock className="size-4" />
            Disponibilidad
          </Button>
          <Button
            variant="outline"
            render={<NavLink href={`/personal/${id}/planilla`} />}
            nativeButton={false}
          >
            <FileSpreadsheet className="size-4" />
            Planilla
          </Button>
          <Button
            variant="outline"
            render={<NavLink href={`/personal/${id}/tarifas`} />}
            nativeButton={false}
          >
            <DollarSign className="size-4" />
            Tarifas
          </Button>
          {canEdit ? (
            <Button
              variant="outline"
              render={<NavLink href={`/personal/${id}/editar`} />}
              nativeButton={false}
            >
              <Pencil className="size-4" />
              Editar
            </Button>
          ) : null}
          {canDelete ? (
          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="destructive" />}>
              <Trash2 className="size-4" />
              Eliminar
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  ¿Eliminar a {staff.first_name} {staff.last_name}?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción desactiva al colaborador (baja lógica).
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
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="bg-primary text-primary-foreground flex size-11 items-center justify-center rounded-full text-sm font-semibold">
          {staff.first_name[0]}
          {staff.last_name[0]}
        </div>
        <div>
          <h1 className="text-2xl font-semibold">
            {staff.first_name} {staff.last_name}
          </h1>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{PROFESSION_LABEL[staff.profession]}</Badge>
            {staff.is_active ? (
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
            {staff.email}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Phone className="text-muted-foreground size-4" />
            {staff.phone}
          </div>
          <div className="flex items-start gap-2 text-sm sm:col-span-2">
            <MapPin className="text-muted-foreground mt-0.5 size-4 shrink-0" />
            <span>
              {staff.address}
              {staff.address_reference ? ` (${staff.address_reference})` : ""}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Datos personales y calificación</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Documento"
            value={`${DOCUMENT_TYPE_LABEL[staff.document_type]} ${staff.document_number}`}
          />
          <Field
            label="Género"
            value={staff.gender === "femenino" ? "Femenino" : "Masculino"}
          />
          <Field label="Fecha de nacimiento" value={staff.birth_date} />
          <Field label="Formación" value={staff.education} />
          <div className="sm:col-span-2">
            <p className="text-muted-foreground text-xs">Niveles habilitados</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {staff.levels.map((level) => (
                <Badge key={level} variant="outline">
                  {LEVEL_LABEL[level]}
                </Badge>
              ))}
            </div>
          </div>
          {staff.work_experience ? (
            <div className="sm:col-span-2">
              <p className="text-muted-foreground text-xs">Experiencia</p>
              <p className="text-sm">{staff.work_experience}</p>
            </div>
          ) : null}
          {staff.cv_url ? (
            <div className="sm:col-span-2">
              <p className="text-muted-foreground text-xs">Currículum</p>
              <a
                href={staff.cv_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary text-sm hover:underline"
              >
                Ver CV adjunto
              </a>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Datos bancarios y tarifa</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {staff.bank_account ? (
            <>
              <Field label="Banco" value={staff.bank_account.bank_name} />
              <MaskedField
                label="Número de cuenta"
                last4={staff.bank_account.account_last4}
              />
              <MaskedField label="CCI" last4={staff.bank_account.cci_last4} />
            </>
          ) : (
            <div className="sm:col-span-2">
              <EmptyState
                icon={Landmark}
                title="Sin datos bancarios"
                description="Este colaborador aún no tiene una cuenta bancaria registrada."
              />
            </div>
          )}
          {staff.current_rate ? (
            <>
              <Field
                label="Tarifa por hora"
                value={`S/ ${staff.current_rate.hourly_rate.toFixed(2)}`}
              />
              <Field
                label="Tarifa por turno"
                value={`S/ ${staff.current_rate.shift_rate.toFixed(2)}`}
              />
              <Field
                label="Recargo domingo"
                value={`${staff.current_rate.sunday_surcharge_percent}%`}
              />
              <Field
                label="Vigente desde"
                value={staff.current_rate.effective_from}
              />
            </>
          ) : null}
        </CardContent>
      </Card>

      <AppAccessCard
        email={staff.email}
        generate={() => staffApi.generateCredentials(staff.id)}
        canEdit={canEdit}
      />
    </div>
  )
}
