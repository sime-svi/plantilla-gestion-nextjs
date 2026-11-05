import "server-only"
import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { cache } from "react"
import { type CurrentUser, isAdmin, toCurrentUser } from "@/lib/current-user"
import { auth } from "@/server/auth/auth"

// La sesión se valida contra la base de datos en cada petición (ADR-003), nunca solo con la
// cookie. Dentro de una misma petición se lee una vez, aunque la pidan varios componentes.
// Con Cache Components, quien llame a estas funciones desde una página tiene que estar dentro de
// una zona de carga (<Suspense> o loading.tsx).
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session || session.user.banned) return null
  return toCurrentUser(session.user)
})

/** Para páginas: sin una sesión válida, al login. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser()
  if (!user) redirect("/login")
  return user
}

/**
 * Para páginas solo de administración. A quien no es administrador la página le responde como si
 * no existiera (404): no revela que está ahí.
 */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser()
  if (!isAdmin(user)) notFound()
  return user
}
