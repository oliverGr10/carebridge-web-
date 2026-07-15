"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

import { useSidebar } from "@/components/ui/sidebar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"


export function SidebarEdgeToggle() {
  const { state, isMobile, openMobile, toggleSidebar } = useSidebar()
  const isOpen = isMobile ? openMobile : state === "expanded"

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={isOpen ? "Cerrar panel" : "Abrir panel"}
            className={cn(
              "border-border bg-background text-muted-foreground hover:text-foreground hover:border-ring absolute top-[68px] -left-3 z-20 flex size-6 cursor-pointer items-center justify-center rounded-full border shadow-sm transition-colors"
            )}
          />
        }
      >
        {isOpen ? (
          <ChevronLeft className="size-3.5" />
        ) : (
          <ChevronRight className="size-3.5" />
        )}
      </TooltipTrigger>
      <TooltipContent side="right">
        {isOpen ? "Cerrar panel" : "Abrir panel"}
      </TooltipContent>
    </Tooltip>
  )
}
