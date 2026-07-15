import {
  Bell,
  BookOpen,
  Building2,
  CalendarHeart,
  CalendarRange,
  ClipboardCheck,
  Cog,
  FileText,
  FlaskConical,
  HeartHandshake,
  Image,
  Mail,
  Newspaper,
  Package,
  Quote,
  ShieldCheck,
  Stethoscope,
  UserCog,
  type LucideIcon,
} from "lucide-react"
import { BarChart3 } from "lucide-react"

export type NavItem = {
  moduleCode: string
  label: string
  href: string
  icon: LucideIcon
}

export type NavSection = {
  label: string
  items: NavItem[]
}

export const navSections: NavSection[] = [
  {
    label: "Apps",
    items: [
      { moduleCode: "clientes", label: "Clientes", href: "/clientes", icon: Building2 },
      { moduleCode: "personal", label: "Personal", href: "/personal", icon: UserCog },
      {
        moduleCode: "personal",
        label: "Turnos Personal",
        href: "/personal/turnos",
        icon: CalendarRange,
      },
      {
        moduleCode: "administradores",
        label: "Administradores",
        href: "/administradores",
        icon: ShieldCheck,
      },
      { moduleCode: "servicios", label: "Servicios", href: "/servicios", icon: Stethoscope },
      {
        moduleCode: "ordenes_servicio",
        label: "Órdenes de Servicio",
        href: "/ordenes",
        icon: ClipboardCheck,
      },
      { moduleCode: "sustancias", label: "Sustancias", href: "/sustancias", icon: FlaskConical },
      { moduleCode: "materiales", label: "Materiales", href: "/materiales", icon: Package },
      { moduleCode: "feriados", label: "Feriados", href: "/feriados", icon: CalendarHeart },
      { moduleCode: "reportes", label: "Reportes", href: "/reportes", icon: BarChart3 },
      {
        moduleCode: "notificaciones",
        label: "Notificaciones",
        href: "/notificaciones",
        icon: Bell,
      },
    ],
  },
  {
    label: "Web",
    items: [
      { moduleCode: "banners", label: "Banners", href: "/cms/banners", icon: Image },
      { moduleCode: "historias", label: "Historias", href: "/cms/historias", icon: BookOpen },
      {
        moduleCode: "servicios_web",
        label: "Nuestros servicios",
        href: "/cms/servicios",
        icon: HeartHandshake,
      },
      { moduleCode: "testimonios", label: "Testimonios", href: "/cms/testimonios", icon: Quote },
      { moduleCode: "blog", label: "Blog", href: "/cms/blog", icon: Newspaper },
      { moduleCode: "contacto", label: "Formulario de contacto", href: "/cms/contacto", icon: Mail },
      { moduleCode: "terminos", label: "Términos y condiciones", href: "/cms/terminos", icon: FileText },
      { moduleCode: "configuracion", label: "Configuración", href: "/cms/configuracion", icon: Cog },
    ],
  },
]

export function getFirstAccessibleHref(
  permissions: { module: string; can_view: boolean }[]
): string {
  for (const section of navSections) {
    for (const item of section.items) {
      const allowed = permissions.some(
        (p) => p.module === item.moduleCode && p.can_view
      )
      if (allowed) return item.href
    }
  }
  return "/"
}
