import { apiClient } from "@/lib/api/client"

export type ClientType = "empresa" | "persona_natural"
export type ClientOrigin = "app" | "web" | "backoffice"
export type DocumentType = "dni" | "ce" | "pasaporte"
export type Gender = "masculino" | "femenino"

export type Client = {
  id: string
  client_type: ClientType
  email: string
  phone: string
  display_name: string
  is_active: boolean
  origin: ClientOrigin
  created_at: string
}

export type Patient = {
  id: string
  client_id: string
  first_name: string
  last_name: string
  document_type: DocumentType
  document_number: string
  phone: string
  gender: Gender
  is_active: boolean
}

export type ClientDetail = Client & {
  landline: string | null
  address: string
  address_reference: string | null
  latitude: number
  longitude: number
  consent_given: boolean
  // Persona natural
  document_type: DocumentType | null
  document_number: string | null
  first_name: string | null
  last_name: string | null
  gender: Gender | null
  birth_date: string | null
  // Empresa
  ruc: string | null
  business_name: string | null
  legal_rep_first_name: string | null
  legal_rep_last_name: string | null
  manager_first_name: string | null
  manager_last_name: string | null
  patients: Patient[]
}

export type PaginatedResponse<T> = {
  items: T[]
  total: number
  page: number
  page_size: number
}

export type ListClientsParams = {
  page?: number
  page_size?: number
  client_type?: ClientType
  search?: string
  origin?: ClientOrigin
}

export type LocationInput = {
  address: string
  address_reference?: string
  latitude: number
  longitude: number
}

export type CreatePersonaNaturalInput = {
  client_type: "persona_natural"
  email: string
  phone: string
  landline?: string
  location: LocationInput
  consent_given: boolean
  persona_natural: {
    document_type: DocumentType
    document_number: string
    first_name: string
    last_name: string
    gender: Gender
    birth_date: string
  }
}

export type CreateEmpresaInput = {
  client_type: "empresa"
  email: string
  phone: string
  landline?: string
  location: LocationInput
  consent_given: boolean
  empresa: {
    ruc: string
    business_name: string
    legal_rep_first_name: string
    legal_rep_last_name: string
    manager_first_name: string
    manager_last_name: string
  }
}

export type CreateClientInput = CreatePersonaNaturalInput | CreateEmpresaInput

export type UpdateClientInput = Partial<{
  email: string
  phone: string
  landline: string
  is_active: boolean
  address: string
  address_reference: string
  latitude: number
  longitude: number
  document_type: DocumentType
  document_number: string
  first_name: string
  last_name: string
  gender: Gender
  birth_date: string
  ruc: string
  business_name: string
  legal_rep_first_name: string
  legal_rep_last_name: string
  manager_first_name: string
  manager_last_name: string
}>

export const clientsApi = {
  list: (params: ListClientsParams) =>
    apiClient.get<PaginatedResponse<Client>>("/clients", params),
  get: (id: string) => apiClient.get<ClientDetail>(`/clients/${id}`),
  generateCredentials: (id: string) =>
    apiClient.post<{ message: string; temporary_password: string }>(
      `/clients/${id}/credentials`
    ),
  create: (data: CreateClientInput) =>
    apiClient.post<ClientDetail>("/clients", data),
  update: (id: string, data: UpdateClientInput) =>
    apiClient.patch<ClientDetail>(`/clients/${id}`, data),
  delete: (id: string) => apiClient.delete<void>(`/clients/${id}`),
}
