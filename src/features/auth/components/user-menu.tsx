import { UserMenuDropdown } from "@/features/auth/components/user-menu-dropdown"
import { getSessionUser } from "@/features/auth/server/queries"

/** Menú de usuario del menú lateral. Lee la sesión, así que siempre va dentro de un <Suspense>. */
export async function UserMenu() {
  const user = await getSessionUser()
  if (!user) return null
  return <UserMenuDropdown user={user} />
}
