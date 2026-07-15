"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { BrandMark } from "@/components/shared/brand-mark"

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

      <SidebarHeader className="h-14 shrink-0 items-start justify-center border-b border-border bg-card px-4 py-0 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
        <BrandMark className="group-data-[collapsible=icon]:hidden" />
        <BrandMark
          variant="icon"
          className="hidden group-data-[collapsible=icon]:flex"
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
