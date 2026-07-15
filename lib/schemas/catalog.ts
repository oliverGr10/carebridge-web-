import { z } from "zod"

export const categoryFormSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  sort_order: z.number().min(0).optional(),
})

export type CategoryFormInput = z.infer<typeof categoryFormSchema>

export const serviceFormSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  sort_order: z.number().min(0).optional(),
})

export type ServiceFormInput = z.infer<typeof serviceFormSchema>

export const serviceTypeFormSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  description: z.string().optional(),
  price: z.number().positive("Debe ser mayor a 0").optional(),
  profession: z.enum(["enfermera", "tecnico"]),
  level: z.enum(["nivel_1", "nivel_2", "nivel_3"]),
  sunday_surcharge_percent: z.number().min(0).max(100).optional(),
  requires_material: z.boolean().optional(),
  requires_substance: z.boolean().optional(),
})

export type ServiceTypeFormInput = z.infer<typeof serviceTypeFormSchema>
