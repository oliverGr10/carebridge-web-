"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { navSections } from "@/lib/nav/modules"
import { useSessionStore } from "@/lib/store/session"

export function AppSidebar() {
  const pathname = usePathname()
  const permissions = useSessionStore((s) => s.permissions)
  const canView = (moduleCode: string) =>
    permissions.some((p) => p.module === moduleCode && p.can_view)

  const allHrefs = navSections.flatMap((s) => s.items.map((i) => i.href))
  const activeHref = allHrefs
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0]

  return (
    <Sidebar collapsible="icon">

      {/* El logo ICN es blanco puro — necesita un fondo con color propio en
          los dos temas (cian en claro, azul-noche en oscuro) para no
          volverse invisible. */}
      <SidebarHeader className="h-14 shrink-0 items-start justify-center border-b border-border bg-[#00b4d8] px-4 py-0 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0 dark:bg-[#0b1330]">
        <Image
          src="/brand/icn-logo.png"
          alt="ICN"
          width={109}
          height={36}
          className="h-6 w-auto group-data-[collapsible=icon]:hidden"
        />
        {/* En modo colapsado el wordmark no cabe: se muestra solo el ícono. */}
        <Image
          src="/brand/icn-icon.png"
          alt="ICN"
          width={64}
          height={72}
          className="hidden h-6 w-auto group-data-[collapsible=icon]:block"
        />
      </SidebarHeader>
      <SidebarContent className="gap-3 px-1">
        {navSections.map((section) => {
          const visibleItems = section.items.filter((item) =>
            canView(item.moduleCode)
          )
          if (visibleItems.length === 0) return null

          return (
            <SidebarGroup key={section.label} className="px-2 py-1">
              <SidebarGroupLabel className="px-1 text-[0.7rem] font-semibold tracking-wide uppercase">
                {section.label}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="gap-1">
                  {visibleItems.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        render={<Link href={item.href} />}
                        isActive={item.href === activeHref}
                        tooltip={item.label}
                        className="h-10 gap-3 px-3 text-[0.925rem] [&_svg]:size-[18px]"
                      >
                        <item.icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )
        })}
      </SidebarContent>
    </Sidebar>
  )
}
