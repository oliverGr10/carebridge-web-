"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type Path } from "react-hook-form"
import { Loader2, Lock, Mail } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { IconInput, PasswordToggle } from "@/components/shared/form-fields"
import { NavLink } from "@/components/shared/nav-link"
import { ApiError } from "@/lib/api/errors"
import {
  createAdminFormSchema,
  editAdminFormSchema,
  type CreateAdminFormInput,
  type EditAdminFormInput,
} from "@/lib/schemas/admins"

type CreateProps = {
  mode: "create"
  defaultValues?: Partial<CreateAdminFormInput>
  onSubmit: (values: CreateAdminFormInput) => Promise<void>
}

type EditProps = {
  mode: "edit"
  defaultValues?: Partial<EditAdminFormInput>
  onSubmit: (values: EditAdminFormInput) => Promise<void>
}

type AdminFormProps = CreateProps | EditProps

export function AdminForm(props: AdminFormProps) {
  const { mode, defaultValues, onSubmit } = props
  const [formError, setFormError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const form = useForm<CreateAdminFormInput | EditAdminFormInput>({
    resolver: zodResolver(
      mode === "create" ? createAdminFormSchema : editAdminFormSchema
    ),
    defaultValues:
      mode === "create"
        ? {
            first_name: "",
            last_name: "",
            email: "",
            password: "",
            ...defaultValues,
          }
        : {
            first_name: "",
            last_name: "",
            email: "",
            new_password: "",
            ...defaultValues,
          },
  })

  const isSubmitting = form.formState.isSubmitting

  async function handleSubmit(values: CreateAdminFormInput | EditAdminFormInput) {
    setFormError(null)
    try {
      if (mode === "create") {
        await (onSubmit as CreateProps["onSubmit"])(values as CreateAdminFormInput)
      } else {
        await (onSubmit as EditProps["onSubmit"])(values as EditAdminFormInput)
      }
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.details?.length) {
          for (const detail of error.details) {
            form.setError(
              detail.field as Path<CreateAdminFormInput | EditAdminFormInput>,
              { message: detail.error }
            )
          }
        }
        setFormError(error.message)
      } else {
        setFormError("No se pudo guardar el administrador. Intenta de nuevo.")
      }
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Datos del administrador</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="first_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="last_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Apellido</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Correo electrónico</FormLabel>
                  <FormControl>
                    <IconInput icon={Mail} type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {mode === "create" ? (
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Contraseña</FormLabel>
                    <FormControl>
                      <IconInput
                        icon={Lock}
                        type={showPassword ? "text" : "password"}
                        endAdornment={
                          <PasswordToggle
                            visible={showPassword}
                            onToggle={() => setShowPassword((v) => !v)}
                          />
                        }
                        {...field}
                      />
                    </FormControl>
                    <p className="text-muted-foreground text-xs">
                      Mínimo 8 caracteres, una mayúscula y un número.
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : (
              <FormField
                control={form.control}
                name="new_password"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Nueva contraseña (opcional)</FormLabel>
                    <FormControl>
                      <IconInput
                        icon={Lock}
                        type={showPassword ? "text" : "password"}
                        endAdornment={
                          <PasswordToggle
                            visible={showPassword}
                            onToggle={() => setShowPassword((v) => !v)}
                          />
                        }
                        {...field}
                      />
                    </FormControl>
                    <p className="text-muted-foreground text-xs">
                      Déjalo en blanco para mantener la contraseña actual.
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </CardContent>
        </Card>

        {formError ? (
          <p
            role="alert"
            className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {formError}
          </p>
        ) : null}

        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            render={<NavLink href="/administradores" />}
            nativeButton={false}
            type="button"
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" />
                Guardando...
              </>
            ) : mode === "create" ? (
              "Crear Administrador"
            ) : (
              "Guardar cambios"
            )}
          </Button>
        </div>
      </form>
    </Form>
  )
}
