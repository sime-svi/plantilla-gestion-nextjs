import "server-only"
import type { CurrentUser } from "@/lib/current-user"
import { getCurrentUser } from "@/server/auth/session"

/** El usuario de la sesión para las partes de la interfaz que lo muestran, como el menú de usuario. */
export async function getSessionUser(): Promise<CurrentUser | null> {
  return getCurrentUser()
}
