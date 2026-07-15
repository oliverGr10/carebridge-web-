"use client"

import { useId, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form"
import { FieldLabel, IconInput } from "@/components/shared/form-fields"
import { NavLink } from "@/components/shared/nav-link"
import { authApi } from "@/lib/api/auth"
import { ApiError } from "@/lib/api/errors"
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/schemas/auth"
import { cn } from "@/lib/utils"

export function ForgotPasswordForm() {
  const [formError, setFormError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const emailId = useId()

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "", method: "link" },
  })

  const isSubmitting = form.formState.isSubmitting
  const method = useWatch({ control: form.control, name: "method" })

  async function onSubmit(values: ForgotPasswordInput) {
    setFormError(null)
    try {
      await authApi.forgotPassword(values)
      setSentTo(values.email)
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message)
      } else {
        setFormError("No se pudo conectar con el servidor. Intenta de nuevo.")
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl leading-tight font-bold text-primary">
          ¿Olvidaste tu contraseña?
        </h1>
        <p className="text-sm text-muted-foreground">
          Te enviaremos instrucciones para recuperar el acceso.
        </p>
      </div>

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        {sentTo ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-emerald-500/10">
              <CheckCircle2 className="size-6 text-emerald-600" />
            </div>
            <div className="space-y-1">
              <p className="font-medium">Revisa tu correo</p>
              <p className="text-sm text-muted-foreground">
                Enviamos las instrucciones a <strong>{sentTo}</strong>.
              </p>
            </div>
            <Button
              variant="outline"
              className="w-full"
              nativeButton={false}
              render={
                <NavLink
                  href="/login"
                  loadingMessage="Volviendo a iniciar sesión…"
                />
              }
            >
              <ArrowLeft />
              Volver a iniciar sesión
            </Button>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FieldLabel htmlFor={emailId}>Correo electrónico</FieldLabel>
                    <FormControl>
                      <IconInput
                        id={emailId}
                        icon={Mail}
                        type="email"
                        placeholder="nombre@ejemplo.com"
                        autoComplete="email"
                        disabled={isSubmitting}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-1.5">
                <span className="text-sm font-medium text-foreground/80">
                  ¿Cómo quieres recuperarla?
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { value: "link", label: "Enlace por correo" },
                      { value: "otp", label: "Código OTP" },
                    ] as const
                  ).map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => form.setValue("method", option.value)}
                      className={cn(
                        "rounded-md border px-3 py-2 text-sm font-medium transition-colors",
                        method === option.value
                          ? "border-primary bg-accent text-primary"
                          : "text-muted-foreground hover:bg-muted"
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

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
                    Enviando...
                  </>
                ) : (
                  "Enviar instrucciones"
                )}
              </Button>

              <NavLink
                href="/login"
                loadingMessage="Volviendo a iniciar sesión…"
                className="flex items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="size-4" />
                Volver a iniciar sesión
              </NavLink>
            </form>
          </Form>
        )}
      </div>
    </div>
  )
}
