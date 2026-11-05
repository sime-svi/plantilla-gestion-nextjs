import { z } from "zod"

// Mínimo de Better Auth por defecto (emailAndPassword.minPasswordLength). Si se cambia en
// src/server/auth/auth.ts, hay que cambiarlo también aquí.
export const MIN_PASSWORD_LENGTH = 8
export const MAX_PASSWORD_LENGTH = 128

export const passwordSchema = z
  .string()
  .min(MIN_PASSWORD_LENGTH, {
    error: `Tiene que tener al menos ${MIN_PASSWORD_LENGTH} caracteres`,
  })
  .max(MAX_PASSWORD_LENGTH, { error: `Como mucho ${MAX_PASSWORD_LENGTH} caracteres` })
