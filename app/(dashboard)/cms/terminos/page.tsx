"use client"

import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { FileText, History, Loader2, Plus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/shared/empty-state"
import { HtmlEditor } from "@/components/modules/cms/html-editor"
import { ApiError } from "@/lib/api/errors"
import { siteApi, type LegalDocType, type LegalDocVersion } from "@/lib/api/site"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"
import { cn } from "@/lib/utils"

const DOC_LABEL: Record<LegalDocType, string> = {
  terms_and_conditions: "Términos y condiciones",
  privacy_policy: "Política de privacidad",
}

function NewVersionDialog({
  type,
  initialContent,
  open,
  onOpenChange,
}: {
  type: LegalDocType
  initialContent: string
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const [content, setContent] = useState(initialContent)

  const hasContent = content.replace(/<[^>]*>/g, "").trim().length > 0

  const mutation = useMutation({
    mutationFn: () => siteApi.createLegalVersion(type, content),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["site-legal", type] })
      toast.success("Nueva versión publicada")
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
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Nueva versión — {DOC_LABEL[type]}</DialogTitle>
        </DialogHeader>
        <p className="text-muted-foreground text-sm">
          Se crea una nueva versión del documento; las anteriores quedan en el
          historial.
        </p>
        <HtmlEditor
          value={content}
          onChange={setContent}
          className="min-h-64 max-h-[50vh]"
          placeholder="Contenido del documento…"
        />
        <DialogFooter>
          <Button
            onClick={() => mutation.mutate()}
            disabled={!hasContent || mutation.isPending}
          >
            {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
            Publicar versión
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function LegalDocSection({ type }: { type: LegalDocType }) {
  const { canEdit } = useModulePermissions("terminos")
  const [dialogOpen, setDialogOpen] = useState(false)

  const { data: versions, isLoading } = useQuery({
    queryKey: ["site-legal", type],
    queryFn: () => siteApi.listLegalVersions(type),
  })

  const sorted = [...(versions ?? [])].sort(
    (a, b) => b.version_number - a.version_number
  )
  const current: LegalDocVersion | undefined =
    sorted.find((v) => v.is_published) ?? sorted[0]
  const history = sorted.filter((v) => v.id !== current?.id)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <FileText className="size-4" />
          {DOC_LABEL[type]}
        </CardTitle>
        {canEdit ? (
          <Button size="sm" className="gap-1.5" onClick={() => setDialogOpen(true)}>
            <Plus className="size-4" />
            Nueva versión
          </Button>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <Skeleton className="h-40 w-full" />
        ) : !current ? (
          <EmptyState
            icon={FileText}
            title="Sin contenido"
            description="Aún no se ha publicado ninguna versión."
          />
        ) : (
          <>
            <div className="flex items-center gap-2">
              <Badge className="bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-400/25">
                Versión {current.version_number} · vigente
              </Badge>
              {current.published_at ? (
                <span className="text-muted-foreground text-xs">
                  desde{" "}
                  {new Date(current.published_at).toLocaleDateString("es-PE")}
                </span>
              ) : null}
            </div>
            <div
              className="prose-cms bg-muted/40 max-h-80 overflow-y-auto rounded-md border px-4 py-3 text-sm"
              dangerouslySetInnerHTML={{ __html: current.content }}
            />
            {history.length > 0 ? (
              <Accordion>
                <AccordionItem value="history" className="border-none">
                  <AccordionTrigger className="text-muted-foreground py-1 text-sm hover:no-underline">
                    <span className="flex items-center gap-1.5">
                      <History className="size-3.5" />
                      Versiones anteriores ({history.length})
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-3 pt-2">
                    {history.map((v) => (
                      <div key={v.id} className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">Versión {v.version_number}</Badge>
                          <span className="text-muted-foreground text-xs">
                            {new Date(v.created_at).toLocaleDateString("es-PE")}
                          </span>
                        </div>
                        <div
                          className={cn(
                            "prose-cms text-muted-foreground max-h-40 overflow-y-auto",
                            "rounded-md border px-4 py-3 text-sm"
                          )}
                          dangerouslySetInnerHTML={{ __html: v.content }}
                        />
                      </div>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            ) : null}
          </>
        )}
      </CardContent>

      {dialogOpen ? (
        <NewVersionDialog
          type={type}
          initialContent={current?.content ?? ""}
          open
          onOpenChange={setDialogOpen}
        />
      ) : null}
    </Card>
  )
}

export default function TerminosPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <FileText className="size-4.5" />
          </span>
          Documentos legales
        </h1>
        <p className="text-muted-foreground text-sm">
          Términos y condiciones y política de privacidad de la web, con
          historial de versiones.
        </p>
      </div>

      <LegalDocSection type="terms_and_conditions" />
      <LegalDocSection type="privacy_policy" />
    </div>
  )
}
