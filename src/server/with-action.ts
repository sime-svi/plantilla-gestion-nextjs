import "server-only"
import { unstable_rethrow } from "next/navigation"
import type { z } from "zod"
import type { CurrentUser } from "@/lib/current-user"
import {
  type ErrorCode,
  type FieldErrors,
  UnauthorizedError,
  ValidationError,
  isAppError,
  validationErrorFromZod,
} from "@/lib/errors"
import { getCurrentUser } from "@/server/auth/session"
import { logger } from "@/server/logger"

export type ActionError = {
  code: ErrorCode | "INTERNAL"
  message: string
  fieldErrors?: FieldErrors
}

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: ActionError }

/**
 * Envoltorio común de las Server Actions (ADR-004). Una Server Action es un endpoint público
 * aunque no lo parezca, así que cada llamada comprueba aquí la sesión, sin fiarse del proxy ni del
 * layout. Nunca lanza hacia la interfaz: devuelve un resultado que el formulario sabe pintar.
 */
export function withAction<Schema extends z.ZodType, Output>(
  schema: Schema,
  handler: (input: z.output<Schema>, user: CurrentUser) => Promise<Output>,
): (input: z.input<Schema>) => Promise<ActionResult<Output>> {
  return async (input) => {
    try {
      const user = await getCurrentUser()
      if (!user) throw new UnauthorizedError()

      const parsed = schema.safeParse(input)
      if (!parsed.success) throw validationErrorFromZod(parsed.error)

      return { ok: true, data: await handler(parsed.data, user) }
    } catch (error) {
      // redirect() y notFound() de Next funcionan lanzando: tienen que seguir su camino.
      unstable_rethrow(error)
      return { ok: false, error: toActionError(error) }
    }
  }
}

/**
 * Traduce cualquier error a lo que puede ver el usuario. Los esperados (AppError) conservan su
 * mensaje; de uno inesperado solo sale un código de seguimiento, y el detalle queda en el log.
 */
export function toActionError(error: unknown): ActionError {
  if (error instanceof ValidationError) {
    return { code: error.code, message: error.message, fieldErrors: error.fieldErrors }
  }
  if (isAppError(error)) {
    return { code: error.code, message: error.message }
  }

  const traceId = crypto.randomUUID()
  logger.error("unexpected_error", { traceId, error })
  return {
    code: "INTERNAL",
    message: `Ha ocurrido un error inesperado. Código de seguimiento: ${traceId}`,
  }
}
