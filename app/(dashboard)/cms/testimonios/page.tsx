"use client"

import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Loader2, Pencil, Plus, Quote, Trash2 } from "lucide-react"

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
import { siteApi, type Testimonial } from "@/lib/api/site"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

function TestimonialDialog({
  testimonial,
  open,
  onOpenChange,
}: {
  testimonial: Testimonial | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(testimonial?.name ?? "")
  const [position, setPosition] = useState(testimonial?.position ?? "")
  const [company, setCompany] = useState(testimonial?.company ?? "")
  const [content, setContent] = useState(testimonial?.content ?? "")
  const [imageUrl, setImageUrl] = useState<string | null>(
    testimonial?.image_url ?? null
  )
  const [sortOrder, setSortOrder] = useState(testimonial?.sort_order ?? 1)
  const [isActive, setIsActive] = useState(testimonial?.is_active ?? true)

  const hasContent = content.replace(/<[^>]*>/g, "").trim().length > 0

  const mutation = useMutation({
    mutationFn: () => {
      const payload = {
        name: name.trim(),
        position: position.trim() || null,
        company: company.trim() || null,
        content,
        image_url: imageUrl,
        sort_order: sortOrder,
        is_active: isActive,
      }
      return testimonial
        ? siteApi.updateTestimonial(testimonial.id, payload)
        : siteApi.createTestimonial(payload)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["site-testimonials"] })
      toast.success(testimonial ? "Testimonio actualizado" : "Testimonio creado")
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
            {testimonial ? "Editar testimonio" : "Nuevo testimonio"}
          </DialogTitle>
        </DialogHeader>
        <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1">
          <div className="space-y-1.5">
            <Label htmlFor="testimonial-name">Nombre *</Label>
            <Input
              id="testimonial-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre de la persona"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="testimonial-position">Cargo</Label>
              <Input
                id="testimonial-position"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Opcional"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="testimonial-company">Empresa</Label>
              <Input
                id="testimonial-company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Opcional"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Testimonio *</Label>
            <HtmlEditor
              value={content}
              onChange={setContent}
              placeholder="Escribe el testimonio…"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Foto</Label>
            <ImageUploadField value={imageUrl} onChange={setImageUrl} allowClear />
          </div>
          <div className="grid grid-cols-2 items-end gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="testimonial-order">Orden</Label>
              <Input
                id="testimonial-order"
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
            disabled={!name.trim() || !hasContent || mutation.isPending}
          >
            {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
            {testimonial ? "Guardar cambios" : "Crear testimonio"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function DeleteTestimonialButton({ testimonial }: { testimonial: Testimonial }) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => siteApi.deleteTestimonial(testimonial.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["site-testimonials"] })
      toast.success("Testimonio eliminado")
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
          <AlertDialogTitle>
            ¿Eliminar el testimonio de {testimonial.name}?
          </AlertDialogTitle>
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

export default function TestimoniosPage() {
  const { canCreate, canEdit, canDelete } = useModulePermissions("testimonios")
  const [dialogState, setDialogState] = useState<
    { open: false } | { open: true; testimonial: Testimonial | null }
  >({ open: false })

  const { data: testimonials, isLoading } = useQuery({
    queryKey: ["site-testimonials"],
    queryFn: () => siteApi.listTestimonials(),
  })

  const sorted = [...(testimonials ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Quote className="size-4.5" />
            </span>
            Testimonios
          </h1>
          <p className="text-muted-foreground text-sm">
            Opiniones de clientes que se muestran en la web pública.
          </p>
        </div>
        {canCreate ? (
          <Button
            className="gap-1.5"
            onClick={() => setDialogState({ open: true, testimonial: null })}
          >
            <Plus className="size-4" />
            Nuevo testimonio
          </Button>
        ) : null}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <EmptyState
          icon={Quote}
          title="Sin testimonios"
          description="Crea el primer testimonio para la web."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {sorted.map((t) => (
            <Card key={t.id}>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3">
                  <CmsImage
                    src={t.image_url}
                    alt={t.name}
                    className="size-11 shrink-0 rounded-full"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{t.name}</p>
                    <p className="text-muted-foreground truncate text-xs">
                      {[t.position, t.company].filter(Boolean).join(" · ") ||
                        "Cliente"}
                    </p>
                  </div>
                  <Badge variant="outline" className="shrink-0">
                    #{t.sort_order}
                  </Badge>
                </div>
                <div
                  className="prose-cms text-muted-foreground text-sm"
                  dangerouslySetInnerHTML={{ __html: t.content }}
                />
                <div className="flex items-center justify-between">
                  {t.is_active ? (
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
                        onClick={() =>
                          setDialogState({ open: true, testimonial: t })
                        }
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                    ) : null}
                    {canDelete ? <DeleteTestimonialButton testimonial={t} /> : null}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {dialogState.open ? (
        <TestimonialDialog
          key={dialogState.testimonial?.id ?? "new"}
          testimonial={dialogState.testimonial}
          open
          onOpenChange={(open) => {
            if (!open) setDialogState({ open: false })
          }}
        />
      ) : null}
    </div>
  )
}
