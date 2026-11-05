import { HouseIcon, type LucideIcon, UsersIcon } from "lucide-react"
import type { Route } from "next"
import type { Role } from "@/lib/current-user"

export type NavItem = {
  title: string
  href: Route
  icon: LucideIcon
  /**
   * Solo lo ven los administradores. Ocultar el enlace no protege la página: eso lo hace
   * requireAdmin() en la propia página.
   */
  adminOnly?: boolean
}

export type NavGroup = {
  label: string
  items: NavItem[]
}

// Menú lateral de la aplicación. Cada módulo nuevo añade aquí su entrada (`pnpm gen:feature` lo
// hace solo, encima del comentario que lo marca). Si un enlace apunta a una ruta que no existe, la
// comprobación de tipos falla (typedRoutes).
export const navigation: NavGroup[] = [
  {
    label: "General",
    items: [
      { title: "Inicio", href: "/", icon: HouseIcon },
      // gen:feature: entradas nuevas encima de esta línea.
    ],
  },
  {
    label: "Administración",
    items: [{ title: "Usuarios", href: "/usuarios", icon: UsersIcon, adminOnly: true }],
  },
]

/** Los grupos y enlaces que puede ver un rol. Un grupo que se queda sin enlaces no aparece. */
export function visibleNavigation(groups: NavGroup[], role: Role): NavGroup[] {
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => !item.adminOnly || role === "admin"),
    }))
    .filter((group) => group.items.length > 0)
}

/** Si un enlace corresponde a la página actual: la raíz, solo en ella; el resto, también en sus subpáginas. */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}
