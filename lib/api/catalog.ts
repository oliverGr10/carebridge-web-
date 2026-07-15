import { apiClient } from "@/lib/api/client"
import type { Profession, StaffLevel } from "@/lib/api/staff"

export type ServiceType = {
  id: string
  service_id: string
  name: string
  description: string | null
  price: number | null
  profession: Profession
  level: StaffLevel
  sunday_surcharge_percent: number
  requires_material: boolean
  requires_substance: boolean
  is_active: boolean
}

export type CatalogService = {
  id: string
  category_id: string
  name: string
  is_active: boolean
  sort_order: number
  service_types: ServiceType[]
}

export type CatalogCategory = {
  id: string
  name: string
  is_active: boolean
  sort_order: number
  services: CatalogService[]
}

export type Category = {
  id: string
  name: string
  is_active: boolean
  sort_order: number
}

export type Service = {
  id: string
  category_id: string
  name: string
  is_active: boolean
  sort_order: number
}

export type CreateCategoryInput = {
  name: string
  sort_order?: number
}

export type UpdateCategoryInput = Partial<{
  name: string
  is_active: boolean
  sort_order: number
}>

export type CreateServiceInput = {
  name: string
  sort_order?: number
}

export type UpdateServiceInput = Partial<{
  name: string
  is_active: boolean
  sort_order: number
}>

export type CreateServiceTypeInput = {
  name: string
  description?: string
  price?: number
  profession: Profession
  level: StaffLevel
  sunday_surcharge_percent?: number
  requires_material?: boolean
  requires_substance?: boolean
}

export type UpdateServiceTypeInput = Partial<CreateServiceTypeInput> & {
  is_active?: boolean
}

export const catalogApi = {
  getTree: () => apiClient.get<CatalogCategory[]>("/catalog/tree"),
  listCategories: () => apiClient.get<Category[]>("/catalog/categories"),
  createCategory: (data: CreateCategoryInput) =>
    apiClient.post<Category>("/catalog/categories", data),
  updateCategory: (id: string, data: UpdateCategoryInput) =>
    apiClient.patch<Category>(`/catalog/categories/${id}`, data),
  deleteCategory: (id: string) =>
    apiClient.delete<void>(`/catalog/categories/${id}`),
  listServices: (categoryId: string) =>
    apiClient.get<Service[]>(`/catalog/categories/${categoryId}/services`),
  createService: (categoryId: string, data: CreateServiceInput) =>
    apiClient.post<Service>(`/catalog/categories/${categoryId}/services`, data),
  updateService: (id: string, data: UpdateServiceInput) =>
    apiClient.patch<Service>(`/catalog/services/${id}`, data),
  deleteService: (id: string) =>
    apiClient.delete<void>(`/catalog/services/${id}`),
  createServiceType: (serviceId: string, data: CreateServiceTypeInput) =>
    apiClient.post<ServiceType>(`/catalog/services/${serviceId}/types`, data),
  getServiceType: (id: string) =>
    apiClient.get<ServiceType>(`/catalog/service-types/${id}`),
  updateServiceType: (id: string, data: UpdateServiceTypeInput) =>
    apiClient.patch<ServiceType>(`/catalog/service-types/${id}`, data),
  deleteServiceType: (id: string) =>
    apiClient.delete<void>(`/catalog/service-types/${id}`),
}
