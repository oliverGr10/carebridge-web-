import { z } from "zod"

export const substanceFormSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  price_per_application: z.number().positive("Debe ser mayor a 0"),
  stock_quantity: z.number().min(0),
  stock_minimum_alert: z.number().min(0),
})

export type SubstanceFormInput = z.infer<typeof substanceFormSchema>

export const materialFormSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  variant: z.string().optional(),
  stock_quantity: z.number().min(0),
  stock_minimum_alert: z.number().min(0),
})

export type MaterialFormInput = z.infer<typeof materialFormSchema>

export const movementFormSchema = z.object({
  quantity: z.number().refine((v) => v !== 0, "La cantidad no puede ser 0"),
  movement_type: z.enum(["entrada", "salida", "ajuste"]),
  reason: z.string().optional(),
})

export type MovementFormInput = z.infer<typeof movementFormSchema>
