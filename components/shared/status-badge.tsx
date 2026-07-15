import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"


export type SemanticStatus =
  | "active"
  | "inactive"
  | "pending"
  | "in_progress"
  | "completed"
  | "approved"
  | "cancelled"
  | "error"
  | "warning"
  | "info"
  | "neutral"

export const STATUS_BADGE_CLASS: Record<SemanticStatus, string> = {
  active:
    "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-400/25",
  completed:
    "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-400/25",
  approved:
    "bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400 dark:border-blue-400/25",
  info:
    "bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400 dark:border-blue-400/25",
  in_progress:
    "bg-cyan-500/10 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-400 dark:border-cyan-400/25",
  pending:
    "bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-400/25",
  warning:
    "bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-400/25",
  cancelled:
    "bg-destructive/10 text-destructive dark:bg-destructive/15 dark:border-destructive/30",
  error:
    "bg-destructive/10 text-destructive dark:bg-destructive/15 dark:border-destructive/30",
  inactive:
    "bg-zinc-500/10 text-zinc-600 dark:bg-zinc-500/15 dark:text-zinc-400 dark:border-zinc-400/25",
  neutral:
    "bg-zinc-500/10 text-zinc-600 dark:bg-zinc-500/15 dark:text-zinc-400 dark:border-zinc-400/25",
}

export function statusBadgeClass(status: SemanticStatus): string {
  return STATUS_BADGE_CLASS[status]
}

export function StatusBadge({
  status,
  label,
  className,
}: {
  status: SemanticStatus
  label: string
  className?: string
}) {
  return (
    <Badge className={cn(statusBadgeClass(status), className)}>{label}</Badge>
  )
}
