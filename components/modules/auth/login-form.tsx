"use client"

import { useId, useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { ArrowRight, Loader2, Lock, Mail } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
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
import { getFirstAccessibleHref } from "@/lib/nav/modules"
import { loginSchema, type LoginInput } from "@/lib/schemas/auth"
import { useSessionStore } from "@/lib/store/session"

export function LoginForm() {
  const router = useRouter()
  const { startNavigation } = useNavigation()
  const setSession = useSessionStore((s) => s.setSession)
  const [formError, setFormError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const emailId = useId()
  const passwordId = useId()

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  const isSubmitting = form.formState.isSubmitting

  async function onSubmit(values: LoginInput) {
    setFormError(null)
    try {
      const data = await authApi.login(values)
      setSession({
        admin: { id: data.admin_id, name: data.admin_name },
        permissions: data.permissions,
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
      })
      toast.success(`Bienvenido, ${data.admin_name}`)
      startNavigation("Preparando tu panel…")
      router.push(getFirstAccessibleHref(data.permissions))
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
          Iniciar sesión
        </h1>
        <p className="text-sm text-muted-foreground">
          Gestiona clientes y personal desde un solo lugar.
        </p>
      </div>

      <div className="rounded-xl border bg-card p-6 shadow-sm">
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

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <FieldLabel htmlFor={passwordId}>Contraseña</FieldLabel>
                    <NavLink
                      href="/forgot-password"
                      loadingMessage="Abriendo recuperación de contraseña…"
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      ¿Olvidaste tu contraseña?
                    </NavLink>
                  </div>
                  <FormControl>
                    <IconInput
                      id={passwordId}
                      icon={Lock}
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      autoComplete="current-password"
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

            <label className="flex items-center gap-2 text-sm text-foreground/80">
              <Checkbox />
              Recordarme
            </label>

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
                  Ingresando...
                </>
              ) : (
                <>
                  Ingresar
                  <ArrowRight />
                </>
              )}
            </Button>
          </form>
        </Form>
      </div>

      <div className="space-y-2 text-center">
        <p className="text-sm text-muted-foreground">
          ¿Tienes problemas para acceder?{" "}
          <span className="font-medium text-primary">Contactar Soporte IT</span>
        </p>
        <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          Sistemas Operativos
        </p>
      </div>
    </div>
  )
}
