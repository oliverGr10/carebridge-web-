"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch, type Path } from "react-hook-form"
import { Building2, Loader2, Mail, Phone, Search, User } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { IconInput } from "@/components/shared/form-fields"
import { MapPicker } from "@/components/shared/map-picker"
import { DatePicker } from "@/components/shared/date-picker"
import { NavLink } from "@/components/shared/nav-link"
import { ApiError } from "@/lib/api/errors"
import {
  clientFormSchema,
  type ClientFormInput,
} from "@/lib/schemas/clients"
import { cn } from "@/lib/utils"

const DEFAULT_LAT = -12.0464
const DEFAULT_LNG = -77.0428

type ClientFormProps = {
  mode: "create" | "edit"
  defaultValues?: Partial<ClientFormInput>
  onSubmit: (values: ClientFormInput) => Promise<void>
}

export function ClientForm({ mode, defaultValues, onSubmit }: ClientFormProps) {
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<ClientFormInput>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: {
      client_type: "persona_natural",
      email: "",
      phone: "",
      landline: "",
      address: "",
      address_reference: "",
      latitude: DEFAULT_LAT,
      longitude: DEFAULT_LNG,
      consent_given: undefined,
      document_type: "dni",
      document_number: "",
      first_name: "",
      last_name: "",
      gender: "masculino",
      birth_date: "",
      ...defaultValues,
    } as ClientFormInput,
  })

  const clientType = useWatch({ control: form.control, name: "client_type" })
  const latitude = useWatch({ control: form.control, name: "latitude" })
  const longitude = useWatch({ control: form.control, name: "longitude" })
  const isSubmitting = form.formState.isSubmitting
  const [geoQuery, setGeoQuery] = useState("")
  const [isGeoSearching, setIsGeoSearching] = useState(false)

  async function handleGeoSearch() {
    if (!geoQuery.trim()) return
    setIsGeoSearching(true)
    try {
      // Geocodificación con Nominatim (OpenStreetMap), mismo proveedor del mapa.
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=pe&q=${encodeURIComponent(geoQuery)}`,
        { headers: { "Accept-Language": "es" } }
      )
      const results: { lat: string; lon: string }[] = await res.json()
      if (results.length === 0) {
        toast.error("No se encontró la ubicación. Intenta con más detalle.")
        return
      }
      form.setValue("latitude", Number(results[0].lat))
      form.setValue("longitude", Number(results[0].lon))
    } catch {
      toast.error("No se pudo buscar la ubicación.")
    } finally {
      setIsGeoSearching(false)
    }
  }

  async function handleSubmit(values: ClientFormInput) {
    setFormError(null)
    try {
      await onSubmit(values)
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.details?.length) {
          for (const detail of error.details) {
            form.setError(detail.field as Path<ClientFormInput>, {
              message: detail.error,
            })
          }
        }
        setFormError(error.message)
      } else {
        setFormError("No se pudo guardar el cliente. Intenta de nuevo.")
      }
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Tipo de cliente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { value: "persona_natural", label: "Persona Natural", icon: User },
                  { value: "empresa", label: "Empresa", icon: Building2 },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  disabled={mode === "edit"}
                  onClick={() =>
                    form.setValue("client_type", option.value, {
                      shouldValidate: false,
                    })
                  }
                  className={cn(
                    "flex items-center gap-2 rounded-md border px-4 py-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                    clientType === option.value
                      ? "border-primary bg-accent text-primary"
                      : "text-muted-foreground hover:bg-muted"
                  )}
                >
                  <option.icon className="size-4" />
                  {option.label}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {clientType === "empresa" ? "Datos de la empresa" : "Datos personales"}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {clientType === "empresa" ? (
              <>
                <FormField
                  control={form.control}
                  name="ruc"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>RUC</FormLabel>
                      <FormControl>
                        <Input maxLength={11} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="business_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Razón social</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="legal_rep_first_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre del representante legal</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="legal_rep_last_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Apellido del representante legal</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="manager_first_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre del encargado</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="manager_last_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Apellido del encargado</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            ) : (
              <>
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
                  name="document_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de documento</FormLabel>
                      <Select
                        items={{ dni: "DNI", ce: "Carné de Extranjería", pasaporte: "Pasaporte" }}
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="dni">DNI</SelectItem>
                          <SelectItem value="ce">Carné de Extranjería</SelectItem>
                          <SelectItem value="pasaporte">Pasaporte</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="document_number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Número de documento</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Género</FormLabel>
                      <Select
                        items={{ masculino: "Masculino", femenino: "Femenino" }}
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="masculino">Masculino</SelectItem>
                          <SelectItem value="femenino">Femenino</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="birth_date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fecha de nacimiento</FormLabel>
                      <FormControl>
                        <DatePicker value={field.value} onChange={field.onChange} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contacto y ubicación</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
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
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Celular</FormLabel>
                    <FormControl>
                      <IconInput icon={Phone} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="landline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teléfono fijo (opcional)</FormLabel>
                    <FormControl>
                      <IconInput icon={Phone} {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dirección</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address_reference"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Referencia (opcional)</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Ubicación en el mapa</label>
              <p className="text-muted-foreground text-xs">
                Busca una dirección, haz clic en el mapa o edita las coordenadas
                para ajustar la ubicación exacta.
              </p>
              <div className="flex gap-2">
                <IconInput
                  icon={Search}
                  placeholder="Buscar ubicación (ej. Av. Brasil 500, Lima)…"
                  value={geoQuery}
                  onChange={(e) => setGeoQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      handleGeoSearch()
                    }
                  }}
                  className="h-10 flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleGeoSearch}
                  disabled={isGeoSearching || !geoQuery.trim()}
                >
                  {isGeoSearching ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    "Buscar"
                  )}
                </Button>
              </div>
              <MapPicker
                latitude={latitude}
                longitude={longitude}
                onChange={(lat, lng) => {
                  form.setValue("latitude", lat)
                  form.setValue("longitude", lng)
                }}
              />
              <div className="grid gap-4 pt-1 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-muted-foreground text-xs">Latitud</label>
                  <Input
                    type="number"
                    step="0.00001"
                    value={latitude}
                    onChange={(e) => {
                      form.setValue("latitude", e.target.value === "" ? 0 : e.target.valueAsNumber)
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-muted-foreground text-xs">Longitud</label>
                  <Input
                    type="number"
                    step="0.00001"
                    value={longitude}
                    onChange={(e) => {
                      form.setValue("longitude", e.target.value === "" ? 0 : e.target.valueAsNumber)
                    }}
                  />
                </div>
              </div>
            </div>
            <FormField
              control={form.control}
              name="consent_given"
              render={({ field }) => (
                <FormItem>
                  <label className="flex items-start gap-2 text-sm">
                    <Checkbox
                      checked={field.value === true}
                      onCheckedChange={(checked) => field.onChange(checked === true)}
                    />
                    <span>
                      El cliente dio su consentimiento para el tratamiento de sus
                      datos personales.
                    </span>
                  </label>
                  <FormMessage />
                </FormItem>
              )}
            />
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
            render={<NavLink href="/clientes" />}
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
              "Crear Cliente"
            ) : (
              "Guardar cambios"
            )}
          </Button>
        </div>
      </form>
    </Form>
  )
}
