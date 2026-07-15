import { z } from "zod"

export const createAdminFormSchema = z.object({
  first_name: z.string().min(1, "El nombre es obligatorio"),
  last_name: z.string().min(1, "El apellido es obligatorio"),
  email: z.email("Correo inválido").min(1, "El correo es obligatorio"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .regex(/[A-Z]/, "Debe incluir al menos una mayúscula")
    .regex(/[0-9]/, "Debe incluir al menos un número"),
})

export type CreateAdminFormInput = z.infer<typeof createAdminFormSchema>

export const editAdminFormSchema = z
  .object({
    first_name: z.string().min(1, "El nombre es obligatorio"),
    last_name: z.string().min(1, "El apellido es obligatorio"),
    email: z.email("Correo inválido").min(1, "El correo es obligatorio"),
    new_password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres")
      .regex(/[A-Z]/, "Debe incluir al menos una mayúscula")
      .regex(/[0-9]/, "Debe incluir al menos un número")
      .optional()
      .or(z.literal("")),
  })
  .refine((data) => !data.new_password || data.new_password.length >= 8, {
    message: "La contraseña debe tener al menos 8 caracteres",
    path: ["new_password"],
  })

export type EditAdminFormInput = z.infer<typeof editAdminFormSchema>
