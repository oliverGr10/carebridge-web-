"use client"

import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react"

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/shared/empty-state"
import { CmsImage } from "@/components/modules/cms/cms-image"
import { ImageUploadField } from "@/components/modules/cms/image-upload-field"
import { ApiError } from "@/lib/api/errors"
import { siteApi, type Banner, type BannerAudience } from "@/lib/api/site"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

const AUDIENCE_LABELS: Record<BannerAudience, string> = {
  web: "Solo web",
  app: "Solo app",
  ambos: "Web y app",
}

function BannerDialog({
  banner,
  open,
  onOpenChange,
}: {
  banner: Banner | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const [imageUrl, setImageUrl] = useState<string | null>(banner?.image_url ?? null)
  const [title, setTitle] = useState(banner?.title ?? "")
  const [linkUrl, setLinkUrl] = useState(banner?.link_url ?? "")
  const [sortOrder, setSortOrder] = useState(banner?.sort_order ?? 1)
  const [isActive, setIsActive] = useState(banner?.is_active ?? true)
  const [audience, setAudience] = useState<BannerAudience>(banner?.audience ?? "web")

  const mutation = useMutation({
    mutationFn: () => {
      const payload = {
        image_url: imageUrl!,
        title: title.trim() || null,
        link_url: linkUrl.trim() || null,
        sort_order: sortOrder,
        is_active: isActive,
        audience,
      }
      return banner
        ? siteApi.updateBanner(banner.id, payload)
        : siteApi.createBanner(payload)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["site-banners"] })
      toast.success(banner ? "Banner actualizado" : "Banner creado")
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{banner ? "Editar banner" : "Nuevo banner"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Imagen *</Label>
            <ImageUploadField value={imageUrl} onChange={setImageUrl} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="banner-title">Título</Label>
            <Input
              id="banner-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Texto que se muestra sobre el banner (opcional)"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="banner-audience">Dónde se muestra</Label>
            <Select
              items={AUDIENCE_LABELS}
              value={audience}
              onValueChange={(v) => setAudience(v as BannerAudience)}
            >
              <SelectTrigger id="banner-audience" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.entries(AUDIENCE_LABELS) as [BannerAudience, string][]).map(
                  ([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  )
                )}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="banner-link">Enlace</Label>
            <Input
              id="banner-link"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder={
                audience === "app"
                  ? "Ruta interna de la app, ej. /(client)/new-order (opcional)"
                  : "/servicios o https://… (opcional)"
              }
            />
            {audience === "app" ? (
              <p className="text-muted-foreground text-xs">
                Este banner es solo para la app: el enlace debe ser una ruta de la
                app, no del sitio web.
              </p>
            ) : null}
          </div>
          <div className="grid grid-cols-2 items-end gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="banner-order">Orden</Label>
              <Input
                id="banner-order"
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
            disabled={!imageUrl || mutation.isPending}
          >
            {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
            {banner ? "Guardar cambios" : "Crear banner"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function DeleteBannerButton({ banner }: { banner: Banner }) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => siteApi.deleteBanner(banner.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["site-banners"] })
      toast.success("Banner eliminado")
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
          <AlertDialogTitle>¿Eliminar este banner?</AlertDialogTitle>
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

export default function BannersPage() {
  const { canCreate, canEdit, canDelete } = useModulePermissions("banners")
  const [dialogState, setDialogState] = useState<
    { open: false } | { open: true; banner: Banner | null }
  >({ open: false })

  const { data: banners, isLoading } = useQuery({
    queryKey: ["site-banners"],
    queryFn: () => siteApi.listBanners(),
  })

  const sorted = [...(banners ?? [])].sort((a, b) => a.sort_order - b.sort_order)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <ImageIcon className="size-4.5" />
            </span>
            Banners
          </h1>
          <p className="text-muted-foreground text-sm">
            Imágenes del carrusel principal de la web pública.
          </p>
        </div>
        {canCreate ? (
          <Button
            className="gap-1.5"
            onClick={() => setDialogState({ open: true, banner: null })}
          >
            <Plus className="size-4" />
            Nuevo banner
          </Button>
        ) : null}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-56 w-full" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="Sin banners"
          description="Crea el primer banner para el carrusel de la web."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((banner) => (
            <Card key={banner.id} className="gap-0 overflow-hidden py-0">
              <CmsImage
                src={banner.image_url}
                alt={banner.title ?? "Banner"}
                className="h-36 w-full"
              />
              <CardContent className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">
                    {banner.title ?? (
                      <span className="text-muted-foreground italic">Sin título</span>
                    )}
                  </p>
                  <Badge variant="outline" className="shrink-0">
                    #{banner.sort_order}
                  </Badge>
                </div>
                {banner.link_url ? (
                  <p className="text-muted-foreground flex items-center gap-1 truncate text-xs">
                    <ExternalLink className="size-3 shrink-0" />
                    {banner.link_url}
                  </p>
                ) : null}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1.5">
                    {banner.is_active ? (
                      <Badge className="bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-400/25">
                        Publicado
                      </Badge>
                    ) : (
                      <Badge variant="secondary">Oculto</Badge>
                    )}
                    <Badge variant="outline">{AUDIENCE_LABELS[banner.audience]}</Badge>
                  </div>
                  <div className="flex gap-1">
                    {canEdit ? (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setDialogState({ open: true, banner })}
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                    ) : null}
                    {canDelete ? <DeleteBannerButton banner={banner} /> : null}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {dialogState.open ? (
        <BannerDialog
          key={dialogState.banner?.id ?? "new"}
          banner={dialogState.banner}
          open
          onOpenChange={(open) => {
            if (!open) setDialogState({ open: false })
          }}
        />
      ) : null}
    </div>
  )
}
