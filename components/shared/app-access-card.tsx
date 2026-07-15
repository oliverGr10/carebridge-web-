"use client"

import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { Check, Copy, KeyRound, Loader2, Smartphone } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import { ApiError } from "@/lib/api/errors"


export function AppAccessCard({
  email,
  generate,
  canEdit,
}: {
  email: string
  generate: () => Promise<{ message: string; temporary_password: string }>
  canEdit: boolean
}) {
  const [tempPassword, setTempPassword] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const mutation = useMutation({
    mutationFn: generate,
    onSuccess: (data) => {
      setTempPassword(data.temporary_password)
      setCopied(false)
      toast.success("Credenciales generadas y enviadas por email")
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "No se pudieron generar las credenciales."
      )
    },
  })

  async function copyPassword() {
    if (!tempPassword) return
    await navigator.clipboard.writeText(tempPassword)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="size-4" />
          Acceso a la app
        </CardTitle>
        {canEdit ? (
          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="outline" size="sm" />}>
              <KeyRound className="size-4" />
              Generar / resetear acceso
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Generar credenciales de la app?</AlertDialogTitle>
                <AlertDialogDescription>
                  Se creará una contraseña temporal y se enviará una invitación a{" "}
                  <span className="text-foreground font-medium">{email}</span>. Si
                  ya tenía acceso, la contraseña anterior deja de funcionar y se
                  desbloquea la cuenta.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => mutation.mutate()}
                  disabled={mutation.isPending}
                >
                  {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
                  Generar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : null}
      </CardHeader>
      <CardContent>
        {tempPassword ? (
          <div className="space-y-2">
            <p className="text-muted-foreground text-sm">
              Contraseña temporal (guárdala ahora, no se volverá a mostrar):
            </p>
            <div className="flex items-center gap-2">
              <code className="bg-muted rounded-md px-3 py-1.5 font-mono text-sm">
                {tempPassword}
              </code>
              <Button variant="ghost" size="icon-sm" onClick={copyPassword}>
                {copied ? (
                  <Check className="size-3.5 text-emerald-500" />
                ) : (
                  <Copy className="size-3.5" />
                )}
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">
            Credenciales para iniciar sesión en la aplicación móvil. La invitación
            con la contraseña temporal llega al correo registrado.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
