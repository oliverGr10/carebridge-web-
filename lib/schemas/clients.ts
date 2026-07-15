import { z } from "zod"

export const documentTypeSchema = z.enum(["dni", "ce", "pasaporte"])
export const genderSchema = z.enum(["masculino", "femenino"])

const baseClientFields = {
  email: z.email("Correo inválido").min(1, "El correo es obligatorio"),
  phone: z.string().min(6, "Celular inválido"),
  landline: z.string().optional(),
  address: z.string().min(1, "La dirección es obligatoria"),
  address_reference: z.string().optional(),
  latitude: z.number(),
  longitude: z.number(),
  consent_given: z.literal(true, {
    error: "Debes registrar el consentimiento del cliente",
  }),
}

export const personaNaturalFormSchema = z.object({
  client_type: z.literal("persona_natural"),
  ...baseClientFields,
  document_type: documentTypeSchema,
  document_number: z.string().min(6, "Documento inválido"),
  first_name: z.string().min(1, "El nombre es obligatorio"),
  last_name: z.string().min(1, "El apellido es obligatorio"),
  gender: genderSchema,
  birth_date: z.string().min(1, "La fecha de nacimiento es obligatoria"),
})

export const empresaFormSchema = z.object({
  client_type: z.literal("empresa"),
  ...baseClientFields,
  ruc: z.string().min(11, "RUC inválido").max(11, "RUC inválido"),
  business_name: z.string().min(1, "La razón social es obligatoria"),
  legal_rep_first_name: z.string().min(1, "Obligatorio"),
  legal_rep_last_name: z.string().min(1, "Obligatorio"),
  manager_first_name: z.string().min(1, "Obligatorio"),
  manager_last_name: z.string().min(1, "Obligatorio"),
})

export const clientFormSchema = z.discriminatedUnion("client_type", [
  personaNaturalFormSchema,
  empresaFormSchema,
])

export type ClientFormInput = z.infer<typeof clientFormSchema>
export type PersonaNaturalFormInput = z.infer<typeof personaNaturalFormSchema>
export type EmpresaFormInput = z.infer<typeof empresaFormSchema>
