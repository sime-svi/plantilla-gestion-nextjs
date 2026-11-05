import "server-only"
import { unstable_rethrow } from "next/navigation"
import { type NextRequest, NextResponse } from "next/server"
import type { CurrentUser } from "@/lib/current-user"
import { UnauthorizedError, isAppError } from "@/lib/errors"
import { getCurrentUser } from "@/server/auth/session"
import { toActionError } from "@/server/with-action"

type RouteParams = Record<string, string | string[] | undefined>

type ApiContext<Params extends RouteParams> = {
  request: NextRequest
  user: CurrentUser
  params: Params
}

/**
 * Envoltorio común de los route handlers con sesión (ADR-004): misma comprobación de sesión y
 * mismo formato de error que withAction, con su código HTTP. Las rutas públicas o autenticadas
 * con un secreto (webhooks, tareas programadas) no lo usan.
 */
export function withApi<Output, Params extends RouteParams = RouteParams>(
  handler: (context: ApiContext<Params>) => Promise<Output>,
) {
  return async (
    request: NextRequest,
    context: { params: Promise<Params> },
  ): Promise<NextResponse> => {
    try {
      const user = await getCurrentUser()
      if (!user) throw new UnauthorizedError()

      const data = await handler({ request, user, params: await context.params })
      return NextResponse.json({ ok: true, data })
    } catch (error) {
      unstable_rethrow(error)
      return NextResponse.json(
        { ok: false, error: toActionError(error) },
        { status: isAppError(error) ? error.status : 500 },
      )
    }
  }
}
