"use client"

import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { BookOpen, Loader2, Pencil, Plus, Trash2 } from "lucide-react"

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
import { siteApi, type Story } from "@/lib/api/site"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

function StoryDialog({
  story,
  open,
  onOpenChange,
}: {
  story: Story | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const [imageUrl, setImageUrl] = useState<string | null>(story?.image_url ?? null)
  const [description, setDescription] = useState(story?.description ?? "")
  const [sortOrder, setSortOrder] = useState(story?.sort_order ?? 1)
  const [isActive, setIsActive] = useState(story?.is_active ?? true)

  const hasDescription = description.replace(/<[^>]*>/g, "").trim().length > 0

  const mutation = useMutation({
    mutationFn: () => {
      const payload = {
        image_url: imageUrl!,
        description,
        sort_order: sortOrder,
        is_active: isActive,
      }
      return story
        ? siteApi.updateStory(story.id, payload)
        : siteApi.createStory(payload)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["site-stories"] })
      toast.success(story ? "Historia actualizada" : "Historia creada")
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
          <DialogTitle>{story ? "Editar historia" : "Nueva historia"}</DialogTitle>
        </DialogHeader>
        <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1">
          <div className="space-y-1.5">
            <Label>Imagen *</Label>
            <ImageUploadField value={imageUrl} onChange={setImageUrl} />
          </div>
          <div className="space-y-1.5">
            <Label>Descripción *</Label>
            <HtmlEditor
              value={description}
              onChange={setDescription}
              placeholder="Cuenta la historia…"
            />
          </div>
          <div className="grid grid-cols-2 items-end gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="story-order">Orden</Label>
              <Input
                id="story-order"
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
            disabled={!imageUrl || !hasDescription || mutation.isPending}
          >
            {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
            {story ? "Guardar cambios" : "Crear historia"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function DeleteStoryButton({ story }: { story: Story }) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => siteApi.deleteStory(story.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["site-stories"] })
      toast.success("Historia eliminada")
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
          <AlertDialogTitle>¿Eliminar esta historia?</AlertDialogTitle>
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

export default function HistoriasPage() {
  const { canCreate, canEdit, canDelete } = useModulePermissions("historias")
  const [dialogState, setDialogState] = useState<
    { open: false } | { open: true; story: Story | null }
  >({ open: false })

  const { data: stories, isLoading } = useQuery({
    queryKey: ["site-stories"],
    queryFn: () => siteApi.listStories(),
  })

  const sorted = [...(stories ?? [])].sort((a, b) => a.sort_order - b.sort_order)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <BookOpen className="size-4.5" />
            </span>
            Historias
          </h1>
          <p className="text-muted-foreground text-sm">
            Bloques de &quot;Nuestra historia&quot; que se muestran en la web pública.
          </p>
        </div>
        {canCreate ? (
          <Button
            className="gap-1.5"
            onClick={() => setDialogState({ open: true, story: null })}
          >
            <Plus className="size-4" />
            Nueva historia
          </Button>
        ) : null}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Sin historias"
          description="Crea la primera historia para la web."
        />
      ) : (
        <div className="space-y-4">
          {sorted.map((story) => (
            <Card key={story.id}>
              <CardContent className="flex flex-col gap-4 sm:flex-row">
                <CmsImage
                  src={story.image_url}
                  alt="Historia"
                  className="h-28 w-full shrink-0 rounded-md sm:w-44"
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <div
                    className="prose-cms text-sm"
                    dangerouslySetInnerHTML={{ __html: story.description }}
                  />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {story.is_active ? (
                        <Badge className="bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-400/25">
                          Publicado
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Oculto</Badge>
                      )}
                      <Badge variant="outline">#{story.sort_order}</Badge>
                    </div>
                    <div className="flex gap-1">
                      {canEdit ? (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setDialogState({ open: true, story })}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                      ) : null}
                      {canDelete ? <DeleteStoryButton story={story} /> : null}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {dialogState.open ? (
        <StoryDialog
          key={dialogState.story?.id ?? "new"}
          story={dialogState.story}
          open
          onOpenChange={(open) => {
            if (!open) setDialogState({ open: false })
          }}
        />
      ) : null}
    </div>
  )
}
