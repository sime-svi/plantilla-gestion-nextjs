// Quién hace la petición, tal como lo ve el resto de la aplicación. Lo construye la capa de
// autenticación (src/server/auth/session.ts) a partir de la sesión de Better Auth; las queries,
// los services y los permisos de cada módulo lo reciben como primer argumento.

/** Roles del plugin de administración de Better Auth (ADR-003). */
export const ROLES = ["admin", "user"] as const

export type Role = (typeof ROLES)[number]

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrador",
  user: "Usuario",
}

export type CurrentUser = {
  id: string
  name: string
  email: string
  role: Role
}

/** Usuario tal como lo devuelve Better Auth: el rol puede faltar o venir con un valor desconocido. */
export type AuthUserRecord = {
  id: string
  name: string
  email: string
  role?: string | null
}

// Un rol vacío o desconocido se trata como el de menos permisos: nunca se concede un permiso
// por un dato que no se entiende.
export function parseRole(value: string | null | undefined): Role {
  return value === "admin" ? "admin" : "user"
}

export function toCurrentUser(record: AuthUserRecord): CurrentUser {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    role: parseRole(record.role),
  }
}

export function isAdmin(user: CurrentUser): boolean {
  return user.role === "admin"
}
