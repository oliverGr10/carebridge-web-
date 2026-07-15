"use client"

import { use, useState } from "react"
import { useRouter } from "next/navigation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  ArrowLeft,
  Loader2,
  Mail,
  Pencil,
  Power,
  ShieldCheck,
  Trash2,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { PermissionsMatrix } from "@/components/modules/admins/permissions-matrix"
import { NavLink } from "@/components/shared/nav-link"
import { useNavigation } from "@/components/providers/navigation-provider"
import { adminsApi, type AdminDetail, type AdminPermission } from "@/lib/api/admins"
import { ApiError } from "@/lib/api/errors"
import { useSessionStore } from "@/lib/store/session"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

function PermissionsCard({
  admin,
  onSaved,
}: {
  admin: AdminDetail
  onSaved: () => Promise<unknown>
}) {
  const { canEdit } = useModulePermissions("administradores")
  const [permissions, setPermissions] = useState<AdminPermission[]>(
    admin.permissions
  )
  const [permissionsError, setPermissionsError] = useState<string | null>(null)

  const savePermissionsMutation = useMutation({
    mutationFn: () =>
      adminsApi.setPermissions(
        admin.id,
        permissions.map((p) => ({
          module_code: p.module,
          can_view: p.can_view,
          can_create: p.can_create,
          can_edit: p.can_edit,
          can_delete: p.can_delete,
        }))
      ),
    onSuccess: async () => {
      await onSaved()
      setPermissionsError(null)
      toast.success("Permisos actualizados")
    },
    onError: (error) => {
      setPermissionsError(
        error instanceof ApiError
          ? error.message
          : "No se pudieron guardar los permisos."
      )
    },
  })

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="size-4" />
          Permisos por módulo
        </CardTitle>
        {canEdit ? (
          <Button
            size="sm"
            onClick={() => savePermissionsMutation.mutate()}
            disabled={savePermissionsMutation.isPending}
          >
            {savePermissionsMutation.isPending ? (
              <Loader2 className="animate-spin" />
            ) : null}
            Guardar permisos
          </Button>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-4">
        {permissionsError ? (
          <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {permissionsError}
          </p>
        ) : null}
        <PermissionsMatrix
          value={permissions}
          onChange={setPermissions}
          disabled={!canEdit}
        />
      </CardContent>
    </Card>
  )
}

export default function AdministradorDetallePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()
  const { startNavigation } = useNavigation()
  const currentAdminId = useSessionStore((s) => s.admin?.id)
  const { canEdit, canDelete } = useModulePermissions("administradores")
  const isSelf = id === currentAdminId

  const [deleteError, setDeleteError] = useState<string | null>(null)

  const { data: admin, isLoading } = useQuery({
    queryKey: ["admin-detail", id],
    queryFn: () => adminsApi.get(id),
  })

  const deleteMutation = useMutation({
    mutationFn: () => adminsApi.delete(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admins"] })
      toast.success("Administrador eliminado")
      startNavigation("Volviendo al listado de administradores…")
      router.push("/administradores")
    },
    onError: (error) => {
      setDeleteError(
        error instanceof ApiError ? error.message : "No se pudo eliminar."
      )
    },
  })

  const toggleActiveMutation = useMutation({
    mutationFn: () => adminsApi.update(id, { is_active: !admin?.is_active }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admins"] })
      await queryClient.invalidateQueries({ queryKey: ["admin-detail", id] })
      toast.success(
        admin?.is_active ? "Administrador desactivado" : "Administrador activado"
      )
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo actualizar el estado."
      )
    },
  })

  if (isLoading || !admin) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <NavLink
          href="/administradores"
          className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm"
        >
          <ArrowLeft className="size-4" />
          Volver a Administradores
        </NavLink>
        <div className="flex gap-2">
          {canEdit ? (
            <Button
              variant="outline"
              render={<NavLink href={`/administradores/${id}/editar`} />}
              nativeButton={false}
            >
              <Pencil className="size-4" />
              Editar
            </Button>
          ) : null}
          {canEdit ? (
            <Button
              variant="outline"
              onClick={() => toggleActiveMutation.mutate()}
              disabled={toggleActiveMutation.isPending}
            >
              {toggleActiveMutation.isPending ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Power className="size-4" />
              )}
              {admin.is_active ? "Desactivar" : "Activar"}
            </Button>
          ) : null}
          {!canDelete ? null : isSelf ? (
            <Tooltip>
              <TooltipTrigger render={<div />}>
                <Button variant="destructive" disabled>
                  <Trash2 className="size-4" />
                  Eliminar
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                No puedes eliminar tu propia cuenta
              </TooltipContent>
            </Tooltip>
          ) : (
            <AlertDialog>
              <AlertDialogTrigger render={<Button variant="destructive" />}>
                <Trash2 className="size-4" />
                Eliminar
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    ¿Eliminar a {admin.first_name} {admin.last_name}?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta acción desactiva al administrador (baja lógica).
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
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="bg-primary text-primary-foreground flex size-11 items-center justify-center rounded-full text-sm font-semibold">
          {admin.first_name[0]}
          {admin.last_name[0]}
        </div>
        <div>
          <h1 className="text-2xl font-semibold">
            {admin.first_name} {admin.last_name}
          </h1>
          <div className="flex items-center gap-2">
            {admin.is_active ? (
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
            {admin.email}
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Último acceso</p>
            <p className="text-sm font-medium">
              {admin.last_login_at
                ? new Date(admin.last_login_at).toLocaleString("es-PE")
                : "Nunca ha iniciado sesión"}
            </p>
          </div>
        </CardContent>
      </Card>

      <PermissionsCard
        key={admin.id}
        admin={admin}
        onSaved={() =>
          queryClient.invalidateQueries({ queryKey: ["admin-detail", id] })
        }
      />
    </div>
  )
}
