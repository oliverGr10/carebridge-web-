import { z } from "zod"

export const notificationFormSchema = z.object({
  title: z.string().min(1, "El título es obligatorio"),
  message: z.string().min(1, "El mensaje es obligatorio"),
  audience: z.enum(["clientes", "personal", "todos"]),
})

export type NotificationFormInput = z.infer<typeof notificationFormSchema>
