"use client"

import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { HeartHandshake, Loader2, Pencil, Plus, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/shared/empty-state"
import { CmsImage } from "@/components/modules/cms/cms-image"
import { HtmlEditor } from "@/components/modules/cms/html-editor"
import { ImageUploadField } from "@/components/modules/cms/image-upload-field"
import { ApiError } from "@/lib/api/errors"
import { siteApi, type WebService } from "@/lib/api/site"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

function WebServiceDialog({
  service,
  open,
  onOpenChange,
}: {
  service: WebService | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const [title, setTitle] = useState(service?.title ?? "")
  const [description, setDescription] = useState(service?.description ?? "")
  const [imageUrl, setImageUrl] = useState<string | null>(
    service?.image_url ?? null
  )
  const [sortOrder, setSortOrder] = useState(service?.sort_order ?? 1)
  const [isActive, setIsActive] = useState(service?.is_active ?? true)

  const hasDescription = description.replace(/<[^>]*>/g, "").trim().length > 0

  const mutation = useMutation({
    mutationFn: () => {
      const payload = {
        title: title.trim(),
        description,
        image_url: imageUrl,
        sort_order: sortOrder,
        is_active: isActive,
      }
      return service
        ? siteApi.updateWebService(service.id, payload)
        : siteApi.createWebService(payload)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["site-web-services"] })
      toast.success(service ? "Servicio actualizado" : "Servicio creado")
      onOpenChange(false)
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo guardar."
      )
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {service ? "Editar servicio" : "Nuevo servicio"}
          </DialogTitle>
        </DialogHeader>
        <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1">
          <div className="space-y-1.5">
            <Label htmlFor="ws-title">Título *</Label>
            <Input
              id="ws-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nombre del servicio"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Descripción *</Label>
            <HtmlEditor
              value={description}
              onChange={setDescription}
              placeholder="Describe el servicio…"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Imagen</Label>
            <ImageUploadField value={imageUrl} onChange={setImageUrl} allowClear />
          </div>
          <div className="grid grid-cols-2 items-end gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="ws-order">Orden</Label>
              <Input
                id="ws-order"
                type="number"
                min={1}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.valueAsNumber || 1)}
              />
            </div>
            <label className="flex items-center gap-2 pb-2 text-sm">
              <Checkbox
                checked={isActive}
                onCheckedChange={(checked) => setIsActive(checked === true)}
              />
              Publicado
            </label>
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={() => mutation.mutate()}
            disabled={!title.trim() || !hasDescription || mutation.isPending}
          >
            {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
            {service ? "Guardar cambios" : "Crear servicio"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function DeleteWebServiceButton({ service }: { service: WebService }) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => siteApi.deleteWebService(service.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["site-web-services"] })
      toast.success("Servicio eliminado")
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo eliminar."
      )
    },
  })

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="ghost" size="icon-sm" />}>
        <Trash2 className="text-destructive size-3.5" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar &quot;{service.title}&quot;?</AlertDialogTitle>
          <AlertDialogDescription>
            Dejará de mostrarse en la web pública.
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

export default function ServiciosWebPage() {
  const { canCreate, canEdit, canDelete } = useModulePermissions("servicios_web")
  const [dialogState, setDialogState] = useState<
    { open: false } | { open: true; service: WebService | null }
  >({ open: false })

  const { data: services, isLoading } = useQuery({
    queryKey: ["site-web-services"],
    queryFn: () => siteApi.listWebServices(),
  })

  const sorted = [...(services ?? [])].sort((a, b) => a.sort_order - b.sort_order)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <HeartHandshake className="size-4.5" />
            </span>
            Nuestros servicios
          </h1>
          <p className="text-muted-foreground text-sm">
            Servicios que se presentan en la web pública (independientes del
            catálogo de Apps).
          </p>
        </div>
        {canCreate ? (
          <Button
            className="gap-1.5"
            onClick={() => setDialogState({ open: true, service: null })}
          >
            <Plus className="size-4" />
            Nuevo servicio
          </Button>
        ) : null}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <EmptyState
          icon={HeartHandshake}
          title="Sin servicios web"
          description="Crea el primer servicio para la web."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {sorted.map((service) => (
            <Card key={service.id} className="gap-0 overflow-hidden py-0">
              <CmsImage
                src={service.image_url}
                alt={service.title}
                className="h-32 w-full"
              />
              <CardContent className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium">{service.title}</p>
                  <Badge variant="outline" className="shrink-0">
                    #{service.sort_order}
                  </Badge>
                </div>
                <div
                  className="prose-cms text-muted-foreground text-sm"
                  dangerouslySetInnerHTML={{ __html: service.description }}
                />
                <div className="flex items-center justify-between pt-1">
                  {service.is_active ? (
                    <Badge className="bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-400/25">
                      Publicado
                    </Badge>
                  ) : (
                    <Badge variant="secondary">Oculto</Badge>
                  )}
                  <div className="flex gap-1">
                    {canEdit ? (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setDialogState({ open: true, service })}
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                    ) : null}
                    {canDelete ? (
                      <DeleteWebServiceButton service={service} />
                    ) : null}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {dialogState.open ? (
        <WebServiceDialog
          key={dialogState.service?.id ?? "new"}
          service={dialogState.service}
          open
          onOpenChange={(open) => {
            if (!open) setDialogState({ open: false })
          }}
        />
      ) : null}
    </div>
  )
}
