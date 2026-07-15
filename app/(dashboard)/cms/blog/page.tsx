"use client"

import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import { Loader2, MessageSquare, Newspaper, Pencil, Plus, Trash2 } from "lucide-react"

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
import { DataTable } from "@/components/shared/data-table"
import { CmsImage } from "@/components/modules/cms/cms-image"
import { HtmlEditor } from "@/components/modules/cms/html-editor"
import { ImageUploadField } from "@/components/modules/cms/image-upload-field"
import { ApiError } from "@/lib/api/errors"
import {
  siteApi,
  type BlogComment,
  type BlogCommentStatus,
  type BlogPost,
} from "@/lib/api/site"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

function BlogPostDialog({
  post,
  open,
  onOpenChange,
}: {
  post: BlogPost | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const [title, setTitle] = useState(post?.title ?? "")
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "")
  const [content, setContent] = useState(post?.content ?? "")
  const [imageUrl, setImageUrl] = useState<string | null>(post?.image_url ?? null)
  const [isActive, setIsActive] = useState(post?.is_active ?? true)
  const [isPublished, setIsPublished] = useState(post?.published_at != null || !post)

  const hasContent = content.replace(/<[^>]*>/g, "").trim().length > 0

  const mutation = useMutation({
    mutationFn: () => {
      const payload = {
        title,
        excerpt: excerpt || null,
        content,
        image_url: imageUrl,
        is_active: isActive,
        is_published: isPublished,
      }
      return post
        ? siteApi.updateBlogPost(post.id, payload)
        : siteApi.createBlogPost(payload)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["blog-posts"] })
      toast.success(post ? "Post actualizado" : "Post creado")
      onOpenChange(false)
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : "No se pudo guardar.")
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{post ? "Editar post" : "Nuevo post"}</DialogTitle>
        </DialogHeader>
        <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1">
          <div className="space-y-1.5">
            <Label htmlFor="blog-title">Título *</Label>
            <Input
              id="blog-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="¿Cómo elegir enfermería a domicilio?"
            />
            {post ? (
              <p className="text-muted-foreground text-xs">
                URL: /blog/{post.slug}/ — cambiar el título no cambia la URL.
              </p>
            ) : (
              <p className="text-muted-foreground text-xs">
                La URL (/blog/…/) se genera automáticamente del título.
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="blog-excerpt">Extracto (resumen corto, opcional)</Label>
            <Input
              id="blog-excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Se muestra en el listado del blog"
              maxLength={500}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Imagen de portada</Label>
            <ImageUploadField value={imageUrl} onChange={setImageUrl} />
          </div>
          <div className="space-y-1.5">
            <Label>Contenido *</Label>
            <HtmlEditor
              value={content}
              onChange={setContent}
              placeholder="Escribe el artículo…"
            />
          </div>
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={isPublished}
                onCheckedChange={(checked) => setIsPublished(checked === true)}
              />
              Publicado (visible en la web)
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={isActive}
                onCheckedChange={(checked) => setIsActive(checked === true)}
              />
              Activo
            </label>
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={() => mutation.mutate()}
            disabled={!title.trim() || !hasContent || mutation.isPending}
          >
            {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
            {post ? "Guardar cambios" : "Crear post"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function DeleteBlogPostButton({ post }: { post: BlogPost }) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => siteApi.deleteBlogPost(post.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["blog-posts"] })
      toast.success("Post eliminado")
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : "No se pudo eliminar.")
    },
  })

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="ghost" size="icon-sm" />}>
        <Trash2 className="text-destructive size-3.5" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar este post?</AlertDialogTitle>
          <AlertDialogDescription>
            Dejará de mostrarse en la web pública y sus comentarios se eliminarán.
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

const COMMENT_STATUS_LABEL: Record<BlogCommentStatus, string> = {
  pendiente: "Pendiente",
  aprobado: "Aprobado",
  rechazado: "Rechazado",
}

const COMMENT_STATUS_BADGE: Record<BlogCommentStatus, string> = {
  pendiente: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  aprobado: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  rechazado: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400",
}

function CommentStatusCell({
  comment,
  canEdit,
}: {
  comment: BlogComment
  canEdit: boolean
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (status: BlogCommentStatus) =>
      siteApi.updateBlogCommentStatus(comment.id, status),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["blog-comments"] })
      toast.success("Estado actualizado")
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : "No se pudo actualizar.")
    },
  })

  if (!canEdit) {
    return (
      <Badge className={COMMENT_STATUS_BADGE[comment.status]}>
        {COMMENT_STATUS_LABEL[comment.status]}
      </Badge>
    )
  }

  return (
    <Select
      items={COMMENT_STATUS_LABEL}
      value={comment.status}
      onValueChange={(v) => mutation.mutate(v as BlogCommentStatus)}
      disabled={mutation.isPending}
    >
      <SelectTrigger size="sm" className="w-36" onClick={(e) => e.stopPropagation()}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(COMMENT_STATUS_LABEL).map(([value, label]) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export default function BlogPage() {
  const { canCreate, canEdit, canDelete } = useModulePermissions("blog")
  const [dialogState, setDialogState] = useState<
    { open: false } | { open: true; post: BlogPost | null }
  >({ open: false })

  const { data: posts, isLoading: postsLoading } = useQuery({
    queryKey: ["blog-posts"],
    queryFn: () => siteApi.listBlogPosts(),
  })
  const { data: comments, isLoading: commentsLoading } = useQuery({
    queryKey: ["blog-comments"],
    queryFn: () => siteApi.listBlogComments(),
  })

  const postById = useMemo(() => {
    const map = new Map<string, BlogPost>()
    for (const p of posts ?? []) map.set(p.id, p)
    return map
  }, [posts])

  const pendingCount = (comments ?? []).filter((c) => c.status === "pendiente").length

  const commentColumns: ColumnDef<BlogComment, unknown>[] = [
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
      id: "post",
      header: "Post",
      cell: ({ row }) => (
        <span className="max-w-48 truncate text-sm">
          {postById.get(row.original.blog_post_id)?.title ?? "—"}
        </span>
      ),
    },
    {
      id: "author",
      header: "De",
      cell: ({ row }) => (
        <div className="text-sm">
          <p className="font-medium">{row.original.name}</p>
          <p className="text-muted-foreground text-xs">{row.original.email}</p>
        </div>
      ),
    },
    {
      id: "content",
      header: "Comentario",
      cell: ({ row }) => (
        <p className="max-w-md whitespace-normal text-sm">{row.original.content}</p>
      ),
    },
    {
      id: "status",
      header: "Estado",
      cell: ({ row }) => <CommentStatusCell comment={row.original} canEdit={canEdit} />,
    },
  ]

  return (
    <div className="space-y-10">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-semibold">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Newspaper className="size-4.5" />
              </span>
              Blog
            </h1>
            <p className="text-muted-foreground text-sm">
              Artículos publicados en la web pública.
            </p>
          </div>
          {canCreate ? (
            <Button
              className="gap-1.5"
              onClick={() => setDialogState({ open: true, post: null })}
            >
              <Plus className="size-4" />
              Nuevo post
            </Button>
          ) : null}
        </div>

        {postsLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        ) : (posts ?? []).length === 0 ? (
          <EmptyState
            icon={Newspaper}
            title="Sin posts"
            description="Crea el primer artículo del blog."
          />
        ) : (
          <div className="space-y-4">
            {(posts ?? []).map((post) => (
              <Card key={post.id}>
                <CardContent className="flex flex-col gap-4 sm:flex-row">
                  <CmsImage
                    src={post.image_url}
                    alt={post.title}
                    className="h-28 w-full shrink-0 rounded-md sm:w-44"
                  />
                  <div className="min-w-0 flex-1 space-y-2">
                    <p className="font-medium">{post.title}</p>
                    {post.excerpt ? (
                      <p className="text-muted-foreground line-clamp-2 text-sm">
                        {post.excerpt}
                      </p>
                    ) : null}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {post.published_at ? (
                          <Badge className="bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-400/25">
                            Publicado
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Borrador</Badge>
                        )}
                        {!post.is_active ? <Badge variant="outline">Oculto</Badge> : null}
                      </div>
                      <div className="flex gap-1">
                        {canEdit ? (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setDialogState({ open: true, post })}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                        ) : null}
                        {canDelete ? <DeleteBlogPostButton post={post} /> : null}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <MessageSquare className="size-4.5" />
            Comentarios
          </h2>
          <p className="text-muted-foreground text-sm">
            Un comentario nuevo queda pendiente hasta que lo apruebes — no se publica solo.
            {pendingCount > 0 ? ` ${pendingCount} pendiente(s).` : ""}
          </p>
        </div>
        <DataTable
          columns={commentColumns}
          data={comments ?? []}
          isLoading={commentsLoading}
          emptyTitle="Sin comentarios"
          emptyDescription="Cuando alguien comente un post, aparecerá aquí."
        />
      </div>

      {dialogState.open ? (
        <BlogPostDialog
          key={dialogState.post?.id ?? "new"}
          post={dialogState.post}
          open
          onOpenChange={(open) => {
            if (!open) setDialogState({ open: false })
          }}
        />
      ) : null}
    </div>
  )
}
