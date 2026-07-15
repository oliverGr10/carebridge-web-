import {
  Ban,
  Bell,
  ClipboardList,
  Clock,
  Laptop,
  Mail,
  Megaphone,
  MessageSquare,
  Smartphone,
  UserX,
  Zap,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export const EVENT_TYPE_LABEL: Record<string, string> = {
  nueva_orden: "Nueva orden",
  cancelacion_orden: "Cancelación de orden",
  servicio_aprobado: "Servicio aprobado",
  servicio_finalizado: "Servicio finalizado",
  asignamiento_manual: "Asignación manual",
  inicio_jornada: "Inicio de jornada",
  termino_jornada: "Término de jornada",
  nuevo_servicio: "Nuevo servicio",
  recordatorio_cliente: "Recordatorio a cliente",
  recordatorio_personal: "Recordatorio a personal",
  nuevo_contacto: "Nuevo contacto",
  personal_no_disponible: "Personal no disponible",
  nuevo_comentario_blog: "Nuevo comentario de blog",
}

export const AUDIENCE_LABEL: Record<string, string> = {
  clientes: "Clientes",
  personal: "Personal",
  todos: "Todos",
}


export const TYPE_LABEL: Record<string, string> = {
  ...EVENT_TYPE_LABEL,
  ...AUDIENCE_LABEL,
}

export function typeLabel(type: string): string {
  return TYPE_LABEL[type] ?? type
}


const TYPE_BADGE_CLASS: Record<string, string> = {
  cancelacion_orden:
    "bg-destructive/10 text-destructive dark:bg-destructive/15 dark:border-destructive/30",
  servicio_aprobado:
    "bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400 dark:border-blue-400/25",
  servicio_finalizado:
    "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-400/25",
  nueva_orden:
    "bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400 dark:border-sky-400/25",
  asignamiento_manual:
    "bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400 dark:border-indigo-400/25",
  inicio_jornada:
    "bg-cyan-500/10 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-400 dark:border-cyan-400/25",
  termino_jornada:
    "bg-teal-500/10 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400 dark:border-teal-400/25",
  nuevo_servicio:
    "bg-fuchsia-500/10 text-fuchsia-600 dark:bg-fuchsia-500/15 dark:text-fuchsia-400 dark:border-fuchsia-400/25",
  nuevo_contacto:
    "bg-pink-500/10 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400 dark:border-pink-400/25",
  personal_no_disponible:
    "bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-400/25",
  recordatorio_cliente:
    "bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-400/25",
  recordatorio_personal:
    "bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-400/25",
  nuevo_comentario_blog:
    "bg-violet-500/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400 dark:border-violet-400/25",
  clientes:
    "bg-zinc-500/10 text-zinc-600 dark:bg-zinc-500/15 dark:text-zinc-400 dark:border-zinc-400/25",
  personal:
    "bg-zinc-500/10 text-zinc-600 dark:bg-zinc-500/15 dark:text-zinc-400 dark:border-zinc-400/25",
  todos:
    "bg-zinc-500/10 text-zinc-600 dark:bg-zinc-500/15 dark:text-zinc-400 dark:border-zinc-400/25",
}

export function typeBadgeClass(type: string): string {
  return (
    TYPE_BADGE_CLASS[type] ??
    "bg-zinc-500/10 text-zinc-600 dark:bg-zinc-500/15 dark:text-zinc-400 dark:border-zinc-400/25"
  )
}

const TYPE_ICON: Record<string, typeof ClipboardList> = {
  nueva_orden: ClipboardList,
  cancelacion_orden: Ban,
  servicio_aprobado: ClipboardList,
  servicio_finalizado: ClipboardList,
  asignamiento_manual: ClipboardList,
  inicio_jornada: Clock,
  termino_jornada: Clock,
  personal_no_disponible: UserX,
  nuevo_contacto: Mail,
  nuevo_comentario_blog: MessageSquare,
  clientes: Megaphone,
  personal: Megaphone,
  todos: Megaphone,
}

export function typeIcon(type: string): typeof ClipboardList {
  return TYPE_ICON[type] ?? Bell
}

export function NotificationTypeBadge({
  type,
  audience,
}: {
  type: string
  audience?: string | null
}) {
  return (
    <Badge className={typeBadgeClass(type)}>
      {audience ? "Difusión · " : ""}
      {typeLabel(type)}
    </Badge>
  )
}


export const ORIGIN_LABEL: Record<string, string> = {
  web: "Backoffice",
  app: "App",
  sistema: "Sistema",
}

const ORIGIN_ICON: Record<string, typeof Laptop> = {
  web: Laptop,
  app: Smartphone,
  sistema: Zap,
}

export function NotificationOriginBadge({
  origin,
  className,
}: {
  origin: string
  className?: string
}) {
  const Icon = ORIGIN_ICON[origin]
  return (
    <span
      className={cn(
        "text-muted-foreground inline-flex items-center gap-1 text-xs",
        className
      )}
    >
      {Icon ? <Icon className="size-3.5" /> : null}
      {ORIGIN_LABEL[origin] ?? origin}
    </span>
  )
}


const EVENT_CHANNEL: Record<string, string> = {
  nueva_orden: "App · Cliente",
  cancelacion_orden: "App · Cliente",
  inicio_jornada: "App · Personal",
  termino_jornada: "App · Personal",
  personal_no_disponible: "App · Personal",
  nuevo_contacto: "Web pública",
  nuevo_comentario_blog: "Web pública",
  servicio_aprobado: "Backoffice",
}

export function channelLabel(type: string, origin: string): string {
  if (origin === "web") return "Backoffice"
  return EVENT_CHANNEL[type] ?? ORIGIN_LABEL[origin] ?? origin
}

export function NotificationChannelBadge({
  type,
  origin,
  className,
}: {
  type: string
  origin: string
  className?: string
}) {
  const Icon = type in EVENT_CHANNEL && EVENT_CHANNEL[type]?.startsWith("App") ? Smartphone : Laptop
  const label = channelLabel(type, origin)
  const isSystemFallback = label === ORIGIN_LABEL.sistema
  return (
    <span
      className={cn(
        "text-muted-foreground inline-flex items-center gap-1 text-xs",
        className
      )}
    >
      {isSystemFallback ? <Zap className="size-3.5" /> : <Icon className="size-3.5" />}
      {label}
    </span>
  )
}
