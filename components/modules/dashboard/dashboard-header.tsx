import { ThemeToggle } from "@/components/theme-toggle"
import { UserMenu } from "@/components/modules/dashboard/user-menu"
import { NotificationBell } from "@/components/modules/dashboard/notification-bell"

export function DashboardHeader() {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-card px-4 text-foreground">
      <span className="text-muted-foreground text-sm font-medium">
        Panel Administrativo
      </span>
      <div className="flex-1" />
      <NotificationBell />
      <ThemeToggle />
      <UserMenu />
    </header>
  )
}
