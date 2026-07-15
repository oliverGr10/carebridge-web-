"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  Loader2,
  MapPin,
  Receipt,
  Search,
  Stethoscope,
  TriangleAlertIcon,
  User,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { IconInput } from "@/components/shared/form-fields"
import { MapPicker } from "@/components/shared/map-picker"
import { useNavigation } from "@/components/providers/navigation-provider"
import { ordersApi } from "@/lib/api/orders"
import { clientsApi, type Client, type Patient } from "@/lib/api/clients"
import { catalogApi, type CatalogService, type ServiceType } from "@/lib/api/catalog"
import { inventoryApi } from "@/lib/api/inventory"
import { ApiError } from "@/lib/api/errors"

const DEFAULT_LAT = -12.0464
const DEFAULT_LNG = -77.0428

const LEVEL_LABEL: Record<string, string> = {
  nivel_1: "Nivel 1",
  nivel_2: "Nivel 2",
  nivel_3: "Nivel 3",
}

const VOUCHER_LABEL: Record<string, string> = {
  boleta: "Boleta",
  factura: "Factura",
}

export function CreateOrderForm() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { startNavigation } = useNavigation()
  const [clientQuery, setClientQuery] = useState("")
  const [clientResultsOpen, setClientResultsOpen] = useState(false)
  const [debouncedClientQuery, setDebouncedClientQuery] = useState("")
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [patientId, setPatientId] = useState("")

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedClientQuery(clientQuery), 300)
    return () => clearTimeout(timer)
  }, [clientQuery])

  const { data: clientResults, isFetching: isSearchingClients } = useQuery({
    queryKey: ["clients-search", debouncedClientQuery],
    queryFn: () =>
      clientsApi.list({ search: debouncedClientQuery, page: 1, page_size: 8 }),
    enabled: debouncedClientQuery.trim().length >= 2,
  })

  const { data: clientDetail } = useQuery({
    queryKey: ["client-detail-for-order", selectedClient?.id],
    queryFn: () => clientsApi.get(selectedClient!.id),
    enabled: Boolean(selectedClient),
  })

  function selectClient(client: Client) {
    setSelectedClient(client)
    setClientQuery(client.display_name)
    setClientResultsOpen(false)
    setPatientId("")
  }

  function clearClient() {
    setSelectedClient(null)
    setClientQuery("")
    setPatientId("")
  }

  const { data: catalogTree } = useQuery({
    queryKey: ["catalog-tree-for-order"],
    queryFn: () => catalogApi.getTree(),
  })

  const [categoryId, setCategoryId] = useState("")
  const [serviceId, setServiceId] = useState("")
  const [serviceTypeId, setServiceTypeId] = useState("")
  const [level, setLevel] = useState<string>("")
  const [voucherType, setVoucherType] = useState<string>("boleta")

  const activeCategories = useMemo(
    () => (catalogTree ?? []).filter((c) => c.is_active),
    [catalogTree]
  )
  const servicesInCategory: CatalogService[] = useMemo(
    () =>
      (activeCategories.find((c) => c.id === categoryId)?.services ?? []).filter(
        (s) => s.is_active
      ),
    [activeCategories, categoryId]
  )
  const serviceTypesInService: ServiceType[] = useMemo(
    () =>
      (servicesInCategory.find((s) => s.id === serviceId)?.service_types ?? []).filter(
        (st) => st.is_active
      ),
    [servicesInCategory, serviceId]
  )
  const selectedServiceType = useMemo(
    () => serviceTypesInService.find((st) => st.id === serviceTypeId) ?? null,
    [serviceTypesInService, serviceTypeId]
  )

  const { data: substances } = useQuery({
    queryKey: ["substances-for-order"],
    queryFn: () => inventoryApi.listSubstances(),
    enabled: Boolean(selectedServiceType?.requires_substance),
  })
  const [substanceId, setSubstanceId] = useState("")
  const [frequency, setFrequency] = useState("")
  const [address, setAddress] = useState("")
  const [addressReference, setAddressReference] = useState("")
  const [latitude, setLatitude] = useState(DEFAULT_LAT)
  const [longitude, setLongitude] = useState(DEFAULT_LNG)
  const [geoQuery, setGeoQuery] = useState("")
  const [isGeoSearching, setIsGeoSearching] = useState(false)
  const [notes, setNotes] = useState("")
  const [formError, setFormError] = useState<string | null>(null)

  async function handleGeoSearch() {
    if (!geoQuery.trim()) return
    setIsGeoSearching(true)
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=pe&q=${encodeURIComponent(geoQuery)}`,
        { headers: { "Accept-Language": "es" } }
      )
      const results: { lat: string; lon: string }[] = await res.json()
      if (results.length === 0) {
        toast.error("No se encontró la ubicación. Intenta con más detalle.")
        return
      }
      setLatitude(Number(results[0].lat))
      setLongitude(Number(results[0].lon))
    } catch {
      toast.error("No se pudo buscar la ubicación.")
    } finally {
      setIsGeoSearching(false)
    }
  }

  const requiresSubstance = Boolean(selectedServiceType?.requires_substance)
  const canSubmit =
    Boolean(selectedClient) &&
    Boolean(patientId) &&
    Boolean(categoryId) &&
    Boolean(serviceId) &&
    Boolean(serviceTypeId) &&
    Boolean(level) &&
    Boolean(address.trim()) &&
    (!requiresSubstance || Boolean(substanceId))

  const mutation = useMutation({
    mutationFn: async () => {
      const detail = await ordersApi.create({
        client_id: selectedClient!.id,
        patient_id: patientId,
        service_category_id: categoryId,
        service_id: serviceId,
        service_type_id: serviceTypeId,
        level: level as "nivel_1",
        total: 0,
        voucher_type: voucherType as "boleta",
        address,
        address_reference: addressReference || undefined,
        latitude,
        longitude,
        notes: notes || undefined,
        substance_id: requiresSubstance ? substanceId : undefined,
        frequency: requiresSubstance ? frequency || undefined : undefined,
      })
      return detail
    },
    onSuccess: async (detail) => {
      await queryClient.invalidateQueries({ queryKey: ["orders"] })
      toast.success(`Orden N.º ${detail.order_number} creada correctamente`)
      startNavigation("Volviendo al listado de órdenes…")
      router.push("/ordenes")
    },
    onError: (error) => {
      setFormError(
        error instanceof ApiError ? error.message : "No se pudo crear la orden."
      )
    },
  })

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="size-4" />
            Cliente y paciente
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Cliente</label>
            {selectedClient ? (
              <div className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                <span className="font-medium">{selectedClient.display_name}</span>
                <Button variant="ghost" size="icon-sm" onClick={clearClient} type="button">
                  <X className="size-4" />
                </Button>
              </div>
            ) : (
              <div className="relative">
                <IconInput
                  icon={Search}
                  placeholder="Buscar cliente por nombre, email o documento…"
                  value={clientQuery}
                  onChange={(e) => {
                    setClientQuery(e.target.value)
                    setClientResultsOpen(true)
                  }}
                  onFocus={() => setClientResultsOpen(true)}
                />
                {clientResultsOpen && debouncedClientQuery.trim().length >= 2 ? (
                  <div className="bg-popover absolute z-10 mt-1 w-full rounded-md border shadow-md">
                    {isSearchingClients ? (
                      <p className="text-muted-foreground p-3 text-sm">Buscando…</p>
                    ) : (clientResults?.items.length ?? 0) === 0 ? (
                      <p className="text-muted-foreground p-3 text-sm">
                        Sin resultados.
                      </p>
                    ) : (
                      <ul className="max-h-64 overflow-y-auto p-1">
                        {clientResults!.items.map((c) => (
                          <li key={c.id}>
                            <button
                              type="button"
                              className="hover:bg-accent flex w-full flex-col items-start rounded-sm px-2 py-1.5 text-left text-sm"
                              onClick={() => selectClient(c)}
                            >
                              <span className="font-medium">{c.display_name}</span>
                              <span className="text-muted-foreground text-xs">
                                {c.email}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : null}
              </div>
            )}
            <p className="text-muted-foreground text-xs">
              Escribe al menos 2 caracteres para buscar. ¿No existe todavía?{" "}
              <a href="/clientes/crear" className="underline">
                Créalo primero
              </a>
              .
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Paciente</label>
            <Select
              items={Object.fromEntries(
                (clientDetail?.patients ?? []).map((p: Patient) => [
                  p.id,
                  `${p.first_name} ${p.last_name}`,
                ])
              )}
              value={patientId}
              onValueChange={(v) => setPatientId(v as string)}
              disabled={!selectedClient}
            >
              <SelectTrigger className="w-full">
                <SelectValue
                  placeholder={
                    selectedClient
                      ? "Selecciona un paciente"
                      : "Elige primero un cliente"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {(clientDetail?.patients ?? []).map((p: Patient) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.first_name} {p.last_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedClient && (clientDetail?.patients.length ?? 0) === 0 ? (
              <p className="text-muted-foreground text-xs">
                Este cliente no tiene pacientes registrados todavía.
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Stethoscope className="size-4" />
            Servicio
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Categoría</label>
            <Select
              items={Object.fromEntries(activeCategories.map((c) => [c.id, c.name]))}
              value={categoryId}
              onValueChange={(v) => {
                setCategoryId(v as string)
                setServiceId("")
                setServiceTypeId("")
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecciona una categoría" />
              </SelectTrigger>
              <SelectContent>
                {activeCategories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Servicio</label>
            <Select
              items={Object.fromEntries(servicesInCategory.map((s) => [s.id, s.name]))}
              value={serviceId}
              onValueChange={(v) => {
                setServiceId(v as string)
                setServiceTypeId("")
              }}
              disabled={!categoryId}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecciona un servicio" />
              </SelectTrigger>
              <SelectContent>
                {servicesInCategory.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Tipo de servicio</label>
            <Select
              items={Object.fromEntries(
                serviceTypesInService.map((st) => [
                  st.id,
                  st.price != null ? `${st.name} — S/ ${st.price.toFixed(2)}` : st.name,
                ])
              )}
              value={serviceTypeId}
              onValueChange={(v) => setServiceTypeId(v as string)}
              disabled={!serviceId}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecciona un tipo de servicio" />
              </SelectTrigger>
              <SelectContent>
                {serviceTypesInService.map((st) => (
                  <SelectItem key={st.id} value={st.id}>
                    {st.price != null ? `${st.name} — S/ ${st.price.toFixed(2)}` : st.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Nivel</label>
            <Select
              items={LEVEL_LABEL}
              value={level}
              onValueChange={(v) => setLevel(v as string)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecciona un nivel" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(LEVEL_LABEL).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Comprobante</label>
            <Select
              items={VOUCHER_LABEL}
              value={voucherType}
              onValueChange={(v) => setVoucherType(v as string)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(VOUCHER_LABEL).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {requiresSubstance ? (
            <>
              <div className="space-y-1.5 sm:col-span-2">
                <p className="flex items-center gap-2 rounded-md bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">
                  <TriangleAlertIcon className="size-4 shrink-0" />
                  Este tipo de servicio requiere indicar la sustancia a administrar.
                </p>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Sustancia</label>
                <Select
                  items={Object.fromEntries(
                    (substances ?? []).map((s) => [s.id, s.name])
                  )}
                  value={substanceId}
                  onValueChange={(v) => setSubstanceId(v as string)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona una sustancia" />
                  </SelectTrigger>
                  <SelectContent>
                    {(substances ?? []).map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} ({s.stock_quantity} en stock)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Frecuencia (opcional)</label>
                <Input
                  placeholder="Ej. cada 8 horas"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                />
              </div>
            </>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="size-4" />
            Dirección
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Dirección</label>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Referencia (opcional)</label>
            <Input
              value={addressReference}
              onChange={(e) => setAddressReference(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Ubicación en el mapa</label>
            <p className="text-muted-foreground text-xs">
              Busca una dirección, haz clic en el mapa o edita las coordenadas para
              ajustar la ubicación exacta.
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
                {isGeoSearching ? <Loader2 className="size-4 animate-spin" /> : "Buscar"}
              </Button>
            </div>
            <MapPicker
              latitude={latitude}
              longitude={longitude}
              onChange={(lat, lng) => {
                setLatitude(lat)
                setLongitude(lng)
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
                    setLatitude(e.target.value === "" ? 0 : e.target.valueAsNumber)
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
                    setLongitude(e.target.value === "" ? 0 : e.target.valueAsNumber)
                  }}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="size-4" />
            Notas (opcional)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Cualquier detalle adicional sobre esta orden…"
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
          type="button"
          onClick={() => router.push("/ordenes")}
        >
          Cancelar
        </Button>
        <Button
          onClick={() => {
            setFormError(null)
            mutation.mutate()
          }}
          disabled={!canSubmit || mutation.isPending}
        >
          {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
          Crear orden
        </Button>
      </div>
    </div>
  )
}
