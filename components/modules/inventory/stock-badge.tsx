import { StatusBadge, type SemanticStatus } from "@/components/shared/status-badge"
import type { StockStatus } from "@/lib/api/inventory"

const STOCK_STATUS_LABEL: Record<StockStatus, string> = {
  ok: "Stock normal",
  low: "Stock bajo",
  out: "Agotado",
}

// Mapeado al sistema único de estados (components/shared/status-badge.tsx).
const STOCK_SEMANTIC_STATUS: Record<StockStatus, SemanticStatus> = {
  ok: "active",
  low: "warning",
  out: "error",
}

export function StockStatusBadge({ status }: { status: StockStatus }) {
  return (
    <StatusBadge
      status={STOCK_SEMANTIC_STATUS[status]}
      label={STOCK_STATUS_LABEL[status]}
    />
  )
}
