// Errores esperados de la aplicación: un código estable para el programa y un mensaje en
// castellano para el usuario. Los lanzan los services y las queries, y los envoltorios de las
// acciones y de las rutas los convierten en respuestas. Un error que no es AppError es un fallo
// inesperado: nunca se enseña su mensaje al usuario.

import type { z } from "zod"

export type ErrorCode = "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "CONFLICT" | "VALIDATION"

export type FieldErrors = Record<string, string[]>

export class AppError extends Error {
  readonly code: ErrorCode
  readonly status: number

  constructor(code: ErrorCode, status: number, message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = new.target.name
    this.code = code
    this.status = status
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Tienes que iniciar sesión", options?: ErrorOptions) {
    super("UNAUTHORIZED", 401, message, options)
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "No tienes permiso para hacer esto", options?: ErrorOptions) {
    super("FORBIDDEN", 403, message, options)
  }
}

export class NotFoundError extends AppError {
  constructor(message = "No se ha encontrado lo que buscas", options?: ErrorOptions) {
    super("NOT_FOUND", 404, message, options)
  }
}

export class ConflictError extends AppError {
  constructor(message = "Ya existe un registro con esos datos", options?: ErrorOptions) {
    super("CONFLICT", 409, message, options)
  }
}

export class ValidationError extends AppError {
  readonly fieldErrors: FieldErrors

  constructor(
    message = "Revisa los datos marcados",
    fieldErrors: FieldErrors = {},
    options?: ErrorOptions,
  ) {
    super("VALIDATION", 422, message, options)
    this.fieldErrors = fieldErrors
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError
}

/**
 * Convierte los errores de un esquema Zod en un ValidationError con los mensajes de cada campo.
 * Los campos anidados se nombran con puntos ("direccion.codigoPostal"); los errores que no son de
 * un campo concreto van en "_form".
 */
export function validationErrorFromZod(error: z.ZodError, message?: string): ValidationError {
  const fieldErrors: FieldErrors = {}
  for (const issue of error.issues) {
    const field = issue.path.length > 0 ? issue.path.join(".") : "_form"
    fieldErrors[field] = [...(fieldErrors[field] ?? []), issue.message]
  }
  return new ValidationError(message, fieldErrors)
}
