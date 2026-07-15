"use client"

import { useMemo, useState } from "react"
import { endOfMonth, format, startOfMonth } from "date-fns"
import { es } from "date-fns/locale"
import { useQuery } from "@tanstack/react-query"
import { Bar, BarChart, CartesianGrid, LabelList, Rectangle, XAxis, YAxis } from "recharts"
import { toast } from "sonner"
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EmptyState } from "@/components/shared/empty-state"
import { RolGrid } from "@/components/modules/reports/rol-grid"
import { reportsApi } from "@/lib/api/reports"
import { ordersApi } from "@/lib/api/orders"
import { staffApi } from "@/lib/api/staff"
import { clientsApi } from "@/lib/api/clients"
import { inventoryApi } from "@/lib/api/inventory"
import { X } from "lucide-react"

// Paleta categórica propia para las barras — las variables --chart-3/4/5 del
// tema oscuro son grises casi negros (pensadas para otra cosa), así que acá
// usamos colores vívidos fijos, coherentes con la leyenda de turnos.
const RANKING_COLORS = [
  "#17c9dd", // cyan (brand-mint)
  "#f59e0b", // amber
  "#10b981", // emerald
  "#f97316", // orange
  "#6366f1", // indigo
  "#d946ef", // fuchsia
  "#3b82f6", // blue
  "#f43f5e", // rose
]

function topN(
  counts: Map<string, number>,
  n: number
): { name: string; value: number }[] {
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([name, value]) => ({ name, value }))
}

function RankingChart({
  data,
  isLoading,
  emptyText,
  unit,
  unitSingular,
}: {
  data: { name: string; value: number }[]
  isLoading: boolean
  emptyText: string
  unit: string
  unitSingular: string
}) {
  const config: ChartConfig = {
    value: { label: unit },
  }

  if (isLoading) return <Skeleton className="h-64 w-full" />
  if (data.length === 0) {
    return (
      <p className="text-muted-foreground py-8 text-center text-sm">
        {emptyText}
      </p>
    )
  }

  return (
    <ChartContainer config={config} className="aspect-auto h-64 w-full">
      <BarChart
        data={data}
        layout="vertical"
        margin={{ left: 8, right: 56 }}
        barCategoryGap={10}
      >
        <CartesianGrid horizontal={false} stroke="var(--border)" />
        <XAxis type="number" hide />
        <YAxis
          dataKey="name"
          type="category"
          tickLine={false}
          axisLine={false}
          width={140}
          tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
        />
        <ChartTooltip content={<ChartTooltipContent hideLabel />} />
        <Bar
          dataKey="value"
          shape={(props: React.ComponentProps<typeof Rectangle> & { index?: number }) => {
            const { index = 0, ...rest } = props
            return (
              <Rectangle
                {...rest}
                radius={6}
                fill={RANKING_COLORS[index % RANKING_COLORS.length]}
              />
            )
          }}
        >
          <LabelList
            dataKey="value"
            position="right"
            className="fill-foreground"
            fontSize={12}
            formatter={(v) =>
              `${v} ${Number(v) === 1 ? unitSingular : unit.toLowerCase()}`
            }
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}

export default function ReportesPage() {
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [isExporting, setIsExporting] = useState(false)
  const [staffFilter, setStaffFilter] = useState<string>("all")
  const [clientFilter, setClientFilter] = useState<string>("all")

  const dateFrom = format(startOfMonth(month), "yyyy-MM-dd")
  const dateTo = format(endOfMonth(month), "yyyy-MM-dd")

  const rolFilters = {
    date_from: dateFrom,
    date_to: dateTo,
    staff_id: staffFilter === "all" ? undefined : staffFilter,
    client_id: clientFilter === "all" ? undefined : clientFilter,
  }

  const { data: rol, isLoading: isLoadingRol } = useQuery({
    queryKey: ["report-rol", rolFilters],
    queryFn: () => reportsApi.getRol(rolFilters),
  })

  const { data: staffList } = useQuery({
    queryKey: ["staff-select"],
    queryFn: () => staffApi.list({ page: 1, page_size: 100 }),
  })
  const { data: clientsList } = useQuery({
    queryKey: ["clients-select"],
    queryFn: () => clientsApi.list({ page: 1, page_size: 100 }),
  })

  const { data: orders, isLoading: isLoadingOrders } = useQuery({
    queryKey: ["report-orders", dateFrom, dateTo],
    queryFn: () =>
      ordersApi.list({ date_from: dateFrom, date_to: dateTo, page_size: 100 }),
  })

  const { data: shifts, isLoading: isLoadingShifts } = useQuery({
    queryKey: ["all-staff-shifts", dateFrom, dateTo],
    queryFn: () => staffApi.listAllShifts({ date_from: dateFrom, date_to: dateTo }),
  })

  const { data: movements, isLoading: isLoadingMovements } = useQuery({
    queryKey: ["inventory-movements"],
    queryFn: () => inventoryApi.listMovements(),
  })
  const { data: substances } = useQuery({
    queryKey: ["substances"],
    queryFn: () => inventoryApi.listSubstances(),
  })
  const { data: materials } = useQuery({
    queryKey: ["materials"],
    queryFn: () => inventoryApi.listMaterials(),
  })

  const servicesRanking = useMemo(() => {
    const counts = new Map<string, number>()
    for (const o of orders?.items ?? []) {
      if (!o.service_name) continue
      counts.set(o.service_name, (counts.get(o.service_name) ?? 0) + 1)
    }
    return topN(counts, 8)
  }, [orders])

  const staffRanking = useMemo(() => {
    const counts = new Map<string, number>()
    for (const s of shifts ?? []) {
      counts.set(s.staff_name, (counts.get(s.staff_name) ?? 0) + 1)
    }
    return topN(counts, 8)
  }, [shifts])

  const inventoryRanking = useMemo(() => {
    const substanceNameById = new Map((substances ?? []).map((s) => [s.id, s.name]))
    const materialNameById = new Map(
      (materials ?? []).map((m) => [m.id, m.variant ? `${m.name} (${m.variant})` : m.name])
    )
    const counts = new Map<string, number>()
    for (const m of movements ?? []) {
      if (m.movement_type !== "salida") continue
      const d = m.created_at.slice(0, 10)
      if (d < dateFrom || d > dateTo) continue
      const name = m.material_id
        ? (materialNameById.get(m.material_id) ?? "Material")
        : m.substance_id
          ? (substanceNameById.get(m.substance_id) ?? "Sustancia")
          : null
      if (!name) continue
      counts.set(name, (counts.get(name) ?? 0) + Math.abs(m.quantity))
    }
    return topN(counts, 8)
  }, [movements, substances, materials, dateFrom, dateTo])

  async function handleExport() {
    setIsExporting(true)
    try {
      const blob = await reportsApi.exportRol(rolFilters)
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `rol_${dateFrom}_${dateTo}.xlsx`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error("No se pudo exportar el reporte.")
    } finally {
      setIsExporting(false)
    }
  }

  const sortedEntries = [...(rol?.entries ?? [])].sort((a, b) =>
    a.date.localeCompare(b.date)
  )


  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <BarChart3 className="size-4.5" />
            </span>
            Reportes
          </h1>
          <p className="text-muted-foreground text-sm">
            Rol de turnos, servicios más solicitados, personal más activo y
            consumo de inventario.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() =>
              setMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))
            }
          >
            <ChevronLeft className="size-4" />
          </Button>
          <p className="w-36 text-center text-sm font-medium capitalize">
            {format(month, "MMMM 'de' yyyy", { locale: es })}
          </p>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() =>
              setMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))
            }
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          items={{
            all: "Todo el personal",
            ...Object.fromEntries(
              (staffList?.items ?? []).map((s) => [
                s.id,
                `${s.first_name} ${s.last_name}`,
              ])
            ),
          }}
          value={staffFilter}
          onValueChange={(v) => setStaffFilter(v as string)}
        >
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Personal" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todo el personal</SelectItem>
            {(staffList?.items ?? []).map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.first_name} {s.last_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          items={{
            all: "Todos los clientes",
            ...Object.fromEntries(
              (clientsList?.items ?? []).map((c) => [c.id, c.display_name])
            ),
          }}
          value={clientFilter}
          onValueChange={(v) => setClientFilter(v as string)}
        >
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Cliente" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los clientes</SelectItem>
            {(clientsList?.items ?? []).map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.display_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {staffFilter !== "all" || clientFilter !== "all" ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setStaffFilter("all")
              setClientFilter("all")
            }}
          >
            <X className="size-4" />
            Limpiar
          </Button>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Servicios más solicitados
            </CardTitle>
            <p className="text-muted-foreground text-xs">
              Órdenes de servicio registradas este mes, por servicio.
            </p>
          </CardHeader>
          <CardContent>
            <RankingChart
              data={servicesRanking}
              isLoading={isLoadingOrders}
              emptyText="Sin órdenes con servicio asignado este mes."
              unit="Órdenes"
              unitSingular="orden"
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Personal más activo
            </CardTitle>
            <p className="text-muted-foreground text-xs">
              Jornadas trabajadas este mes, por colaborador.
            </p>
          </CardHeader>
          <CardContent>
            <RankingChart
              data={staffRanking}
              isLoading={isLoadingShifts}
              emptyText="Sin jornadas registradas este mes."
              unit="Jornadas"
              unitSingular="jornada"
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Insumos que más rotan
            </CardTitle>
            <p className="text-muted-foreground text-xs">
              Unidades consumidas (salidas de inventario) este mes.
            </p>
          </CardHeader>
          <CardContent>
            <RankingChart
              data={inventoryRanking}
              isLoading={isLoadingMovements}
              emptyText="Sin movimientos de salida este mes."
              unit="Unidades"
              unitSingular="unidad"
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Rol de turnos</CardTitle>
            <div className="mt-1 flex items-center gap-2">
              <Badge variant="outline">{rol?.total_staff ?? 0} colaboradores</Badge>
              <Badge variant="outline">{rol?.total_shifts ?? 0} turnos</Badge>
            </div>
          </div>
          <Button onClick={handleExport} disabled={isExporting} className="gap-1.5">
            {isExporting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Download className="size-4" />
            )}
            Exportar a Excel
          </Button>
        </CardHeader>
        <CardContent>
          {isLoadingRol ? (
            <Skeleton className="h-64 w-full" />
          ) : sortedEntries.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="Sin turnos este mes"
              description="No hay jornadas registradas en el rango seleccionado."
            />
          ) : (
            <RolGrid entries={sortedEntries} month={month} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
