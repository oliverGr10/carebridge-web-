import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/modules/dashboard/app-sidebar"
import { DashboardHeader } from "@/components/modules/dashboard/dashboard-header"
import { SidebarEdgeToggle } from "@/components/modules/dashboard/sidebar-edge-toggle"
import { AuthGuard } from "@/components/modules/dashboard/auth-guard"
import { PageTransitionLoader } from "@/components/shared/page-transition-loader"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthGuard>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="min-w-0">
          <SidebarEdgeToggle />
          <DashboardHeader />
          <main className="relative min-w-0 flex-1 p-4 md:p-6">
            {children}
            <PageTransitionLoader />
          </main>
        </SidebarInset>
      </SidebarProvider>
    </AuthGuard>
  )
}
