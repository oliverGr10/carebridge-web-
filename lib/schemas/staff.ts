import { z } from "zod"

import type { CreateStaffInput } from "@/lib/api/staff"

export const shiftTypeSchema = z.enum([
  "manana",
  "tarde",
  "noche",
  "manana_tarde",
  "manana_tarde_noche",
  "tarde_noche",
  "noche_manana",
  "no_disponible",
])

export const shiftFormSchema = z.object({
  client_id: z.string().min(1, "Selecciona un cliente"),
  date: z.string().min(1, "La fecha es obligatoria"),
  shift: shiftTypeSchema,
})

export type ShiftFormInput = z.infer<typeof shiftFormSchema>

export const availabilityFormSchema = z.object({
  date: z.string().min(1, "La fecha es obligatoria"),
  shift: shiftTypeSchema,
})

export type AvailabilityFormInput = z.infer<typeof availabilityFormSchema>

export const rateFormSchema = z.object({
  hourly_rate: z.number().positive("Debe ser mayor a 0"),
  shift_rate: z.number().positive("Debe ser mayor a 0"),
  sunday_surcharge_percent: z.number().min(0).max(100),
})

export type RateFormInput = z.infer<typeof rateFormSchema>

export const procedureRateFormSchema = z.object({
  service_type_id: z.string().min(1, "Selecciona un procedimiento"),
  rate: z.number().positive("Debe ser mayor a 0"),
})

export type ProcedureRateFormInput = z.infer<typeof procedureRateFormSchema>

export const staffDocumentTypeSchema = z.enum(["dni", "ce", "pasaporte"])
export const staffGenderSchema = z.enum(["masculino", "femenino"])
export const staffLevelSchema = z.enum(["nivel_1", "nivel_2", "nivel_3"])

const bankAccountSchema = z
  .object({
    bank_name: z.string(),
    bank_name_other: z.string(),
    account_number: z.string(),
    cci: z.string(),
  })
  .partial()
  .refine(
    (data) =>
      (!data.bank_name && !data.account_number && !data.cci) ||
      (!!data.bank_name &&
        !!data.account_number &&
        !!data.cci &&
        (data.bank_name !== "Otro" || !!data.bank_name_other)),
    {
      message:
        "Completa banco, número de cuenta y CCI (o deja los tres vacíos)",
    }
  )

export const staffFormSchema = z.object({
  profession: z.enum(["enfermera", "tecnico"]),
  document_type: staffDocumentTypeSchema,
  document_number: z.string().min(6, "Documento inválido"),
  first_name: z.string().min(1, "El nombre es obligatorio"),
  last_name: z.string().min(1, "El apellido es obligatorio"),
  gender: staffGenderSchema,
  birth_date: z.string().min(1, "La fecha de nacimiento es obligatoria"),
  phone: z.string().min(6, "Teléfono inválido"),
  email: z.email("Correo inválido").min(1, "El correo es obligatorio"),
  address: z.string().min(1, "La dirección es obligatoria"),
  address_reference: z.string().optional(),
  cv_url: z.string().optional(),
  levels: z.array(staffLevelSchema).min(1, "Selecciona al menos un nivel"),
  work_experience: z.string().optional(),
  education: z.string().optional(),
  bank_account: bankAccountSchema.optional(),
})

export type StaffFormInput = z.infer<typeof staffFormSchema>

export function toStaffPayload(values: StaffFormInput): CreateStaffInput {
  const { bank_account, ...rest } = values
  const bankName =
    bank_account?.bank_name === "Otro"
      ? bank_account.bank_name_other
      : bank_account?.bank_name

  return {
    ...rest,
    address_reference: values.address_reference || undefined,
    cv_url: values.cv_url || undefined,
    work_experience: values.work_experience || undefined,
    education: values.education || undefined,
    bank_account:
      bankName && bank_account?.account_number && bank_account?.cci
        ? {
            bank_name: bankName,
            account_number: bank_account.account_number,
            cci: bank_account.cci,
          }
        : undefined,
  }
}
