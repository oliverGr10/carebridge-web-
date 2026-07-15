import { z } from "zod"

import { shiftTypeSchema } from "@/lib/schemas/staff"

export const holidayFormSchema = z.object({
  date: z.string().min(1, "La fecha es obligatoria"),
  name: z.string().min(1, "El nombre es obligatorio"),
  percentage_client: z.number().min(0).max(200),
  percentage_staff: z.number().min(0).max(200),
  shift: shiftTypeSchema,
})

export type HolidayFormInput = z.infer<typeof holidayFormSchema>
