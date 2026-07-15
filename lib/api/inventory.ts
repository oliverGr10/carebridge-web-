import { apiClient } from "@/lib/api/client"

export type StockStatus = "ok" | "low" | "out"

export type Substance = {
  id: string
  name: string
  price_per_application: number
  stock_quantity: number
  stock_minimum_alert: number
  is_active: boolean
  stock_status: StockStatus
}

export type Material = {
  id: string
  name: string
  variant: string | null
  stock_quantity: number
  stock_minimum_alert: number
  is_active: boolean
  stock_status: StockStatus
}

// Nota: el formulario de edición sigue reenviando todos los campos aunque el
// backend ya soporta PATCH parcial real — no hace falta, pero tampoco molesta.
export type CreateSubstanceInput = {
  name: string
  price_per_application: number
  stock_quantity: number
  stock_minimum_alert: number
}
export type UpdateSubstanceInput = CreateSubstanceInput & { is_active: boolean }

export type CreateMaterialInput = {
  name: string
  variant?: string
  stock_quantity: number
  stock_minimum_alert: number
}
export type UpdateMaterialInput = CreateMaterialInput & { is_active: boolean }

export type MovementType = "entrada" | "salida" | "ajuste"

export type Movement = {
  id: string
  material_id: string | null
  substance_id: string | null
  quantity: number
  movement_type: MovementType
  reason: string | null
  created_at: string
}

export type CreateMovementInput = {
  material_id?: string
  substance_id?: string
  quantity: number
  movement_type: MovementType
  reason?: string
}

export type InventoryAlert = {
  item_type: "material" | "substance"
  id: string
  name: string
  variant: string | null
  stock_quantity: number
  stock_minimum_alert: number
}

export const inventoryApi = {
  listSubstances: () => apiClient.get<Substance[]>("/inventory/substances"),
  createSubstance: (data: CreateSubstanceInput) =>
    apiClient.post<Substance>("/inventory/substances", data),
  updateSubstance: (id: string, data: UpdateSubstanceInput) =>
    apiClient.patch<Substance>(`/inventory/substances/${id}`, data),
  deleteSubstance: (id: string) =>
    apiClient.delete<void>(`/inventory/substances/${id}`),
  listMaterials: () => apiClient.get<Material[]>("/inventory/materials"),
  createMaterial: (data: CreateMaterialInput) =>
    apiClient.post<Material>("/inventory/materials", data),
  updateMaterial: (id: string, data: UpdateMaterialInput) =>
    apiClient.patch<Material>(`/inventory/materials/${id}`, data),
  deleteMaterial: (id: string) =>
    apiClient.delete<void>(`/inventory/materials/${id}`),
  createMovement: (data: CreateMovementInput) =>
    apiClient.post<Movement>("/inventory/movements", data),
  listMovements: () => apiClient.get<Movement[]>("/inventory/movements"),
  listAlerts: () => apiClient.get<InventoryAlert[]>("/inventory/alerts"),
}
