import { z } from "zod"
import { ROLES } from "@/lib/current-user"
import { passwordSchema } from "@/lib/password"

const idSchema = z.uuid({ error: "Identificador no válido" })

const nameSchema = z
  .string()
  .trim()
  .min(1, { error: "Escribe el nombre" })
  .max(100, { error: "Como mucho 100 caracteres" })

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Escribe un correo válido" }))

const roleSchema = z.enum(ROLES, { error: "Elige un rol" })

export const createUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  role: roleSchema,
  password: passwordSchema,
})

export const updateUserSchema = z.object({
  id: idSchema,
  name: nameSchema,
  role: roleSchema,
})

export const resetUserPasswordSchema = z.object({
  id: idSchema,
  password: passwordSchema,
})

export const setUserActiveSchema = z.object({
  id: idSchema,
  active: z.boolean(),
})

/** Lo que se escribe en el formulario de alta, antes de validarlo. */
export type CreateUserValues = z.input<typeof createUserSchema>
export type CreateUserInput = z.output<typeof createUserSchema>
export type UpdateUserInput = z.output<typeof updateUserSchema>
export type ResetUserPasswordInput = z.output<typeof resetUserPasswordSchema>
export type SetUserActiveInput = z.output<typeof setUserActiveSchema>
