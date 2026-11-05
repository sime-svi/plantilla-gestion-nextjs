import { NavMain } from "@/components/layout/nav-main"
import { getCurrentUser } from "@/server/auth/session"

/** Navegación según el rol de quien ha entrado. Lee la sesión, así que siempre va dentro de un <Suspense>. */
export async function SidebarNavigation() {
  const user = await getCurrentUser()
  if (!user) return null
  return <NavMain role={user.role} />
}
