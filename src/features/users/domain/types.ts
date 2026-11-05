import type { Role } from "@/lib/current-user"

/** Un usuario tal como lo ve la pantalla de gestión: nunca lleva su contraseña ni sus sesiones. */
export type UserDto = {
  id: string
  name: string
  email: string
  role: Role
  active: boolean
  createdAt: Date
}
