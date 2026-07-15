"use client"

import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Camera, Clock, Cog, Globe, Loader2, Mail, Phone } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError } from "@/lib/api/errors"
import { siteApi } from "@/lib/api/site"
import { useModulePermissions } from "@/lib/hooks/use-module-permissions"

const SETTING_META: Record<string, { label: string; icon: typeof Mail; hint?: string }> = {
  business_hours: { label: "Horario de atención", icon: Clock },
  contact_email: { label: "Correo de contacto", icon: Mail },
  contact_phones: {
    label: "Teléfonos",
    icon: Phone,
    hint: "Separa varios números con /",
  },
  social_facebook: { label: "Facebook", icon: Globe, hint: "URL completa del perfil" },
  social_instagram: { label: "Instagram", icon: Camera, hint: "URL completa del perfil" },
}

export default function ConfiguracionPage() {
  const queryClient = useQueryClient()
  const { canEdit } = useModulePermissions("configuracion")
  // Solo se guardan los cambios del usuario; el resto viene del servidor.
  const [edits, setEdits] = useState<Record<string, string>>({})

  const { data: settings, isLoading } = useQuery({
    queryKey: ["site-settings"],
    queryFn: () => siteApi.listSettings(),
  })

  const values: Record<string, string> = Object.fromEntries(
    (settings ?? []).map((s) => [s.key, edits[s.key] ?? s.value])
  )

  const mutation = useMutation({
    mutationFn: () => siteApi.updateSettings(values),
    onSuccess: async (data) => {
      queryClient.setQueryData(["site-settings"], data)
      setEdits({})
      toast.success("Configuración guardada")
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo guardar."
      )
    },
  })

  const keys = settings?.map((s) => s.key) ?? []
  const isDirty = settings
    ? settings.some((s) => values[s.key] !== s.value)
    : false

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <Cog className="size-4.5" />
          </span>
          Configuración del sitio
        </h1>
        <p className="text-muted-foreground text-sm">
          Datos de contacto y redes sociales que se muestran en la web pública.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información pública</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault()
                mutation.mutate()
              }}
            >
              <fieldset disabled={!canEdit} className="space-y-4">
                {keys.map((key) => {
                  const meta = SETTING_META[key]
                  const Icon = meta?.icon ?? Cog
                  return (
                    <div key={key} className="space-y-1.5">
                      <Label
                        htmlFor={`setting-${key}`}
                        className="flex items-center gap-1.5"
                      >
                        <Icon className="text-muted-foreground size-3.5" />
                        {meta?.label ?? key}
                      </Label>
                      <Input
                        id={`setting-${key}`}
                        value={values[key] ?? ""}
                        onChange={(e) =>
                          setEdits((prev) => ({ ...prev, [key]: e.target.value }))
                        }
                      />
                      {meta?.hint ? (
                        <p className="text-muted-foreground text-xs">{meta.hint}</p>
                      ) : null}
                    </div>
                  )
                })}
              </fieldset>
              {canEdit ? (
                <div className="flex justify-end">
                  <Button type="submit" disabled={!isDirty || mutation.isPending}>
                    {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
                    Guardar cambios
                  </Button>
                </div>
              ) : null}
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
