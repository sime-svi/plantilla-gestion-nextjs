import { z } from "zod"
import { passwordSchema } from "@/lib/password"

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Escribe un correo válido" })),
  password: z.string().min(1, { error: "Escribe la contraseña" }),
})

export type SignInInput = z.infer<typeof signInSchema>

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { error: "Escribe tu contraseña actual" }),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, { error: "Repite la contraseña nueva" }),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    error: "No coincide con la contraseña nueva",
    path: ["confirmPassword"],
  })
  .refine((value) => value.newPassword !== value.currentPassword, {
    error: "Tiene que ser distinta de la actual",
    path: ["newPassword"],
  })

export type ChangePasswordInput = z.output<typeof changePasswordSchema>
