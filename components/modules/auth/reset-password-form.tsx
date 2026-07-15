"use client"

import { useId, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { AlertTriangle, ArrowLeft, Loader2, Lock } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form"
import {
  FieldLabel,
  IconInput,
  PasswordToggle,
} from "@/components/shared/form-fields"
import { NavLink } from "@/components/shared/nav-link"
import { useNavigation } from "@/components/providers/navigation-provider"
import { authApi } from "@/lib/api/auth"
import { ApiError } from "@/lib/api/errors"
import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/schemas/auth"

export function ResetPasswordForm() {
  const router = useRouter()
  const { startNavigation } = useNavigation()
  const searchParams = useSearchParams()
  const token = searchParams.get("token") ?? ""

  const [formError, setFormError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const newPasswordId = useId()
  const confirmPasswordId = useId()

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, newPassword: "", confirmPassword: "" },
  })

  const isSubmitting = form.formState.isSubmitting

  async function onSubmit(values: ResetPasswordInput) {
    setFormError(null)
    try {
      await authApi.resetPassword({
        token,
        new_password: values.newPassword,
      })
      toast.success("Contraseña actualizada. Ya puedes iniciar sesión.")
      startNavigation("Contraseña actualizada, redirigiendo…")
      router.push("/login")
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message)
      } else {
        setFormError("No se pudo conectar con el servidor. Intenta de nuevo.")
      }
    }
  }

  if (!token) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl leading-tight font-bold text-primary">
          Enlace inválido
        </h1>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="space-y-4 text-center">
            <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-destructive/10">
              <AlertTriangle className="size-6 text-destructive" />
            </div>
            <p className="text-sm text-muted-foreground">
              Este enlace de recuperación no es válido o ya expiró. Solicita
              uno nuevo.
            </p>
            <Button
              variant="outline"
              className="w-full"
              nativeButton={false}
              render={
                <NavLink
                  href="/forgot-password"
                  loadingMessage="Abriendo recuperación de contraseña…"
                />
              }
            >
              <ArrowLeft />
              Solicitar nuevo enlace
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl leading-tight font-bold text-primary">
          Restablecer contraseña
        </h1>
        <p className="text-sm text-muted-foreground">
          Elige una nueva contraseña para tu cuenta.
        </p>
      </div>

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FieldLabel htmlFor={newPasswordId}>
                    Nueva contraseña
                  </FieldLabel>
                  <FormControl>
                    <IconInput
                      id={newPasswordId}
                      icon={Lock}
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      disabled={isSubmitting}
                      endAdornment={
                        <PasswordToggle
                          visible={showPassword}
                          onToggle={() => setShowPassword((v) => !v)}
                        />
                      }
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FieldLabel htmlFor={confirmPasswordId}>
                    Confirmar contraseña
                  </FieldLabel>
                  <FormControl>
                    <IconInput
                      id={confirmPasswordId}
                      icon={Lock}
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      disabled={isSubmitting}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {formError ? (
              <p
                role="alert"
                className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {formError}
              </p>
            ) : null}

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-primary to-[#f9a25c] text-primary-foreground hover:opacity-90"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" />
                  Guardando...
                </>
              ) : (
                "Guardar nueva contraseña"
              )}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  )
}
