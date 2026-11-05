// Alta de usuarios desde la línea de comandos, sin sesión de administrador: la usan el comando
// del primer administrador y los datos de prueba.
import type { Role } from "@/lib/current-user"
import { createUserWithPassword } from "@/server/auth/accounts"
import { prisma } from "@/server/db/prisma"

type UserInput = {
  email: string
  password: string
  name: string
  role: Role
}

/**
 * Crea el usuario si no existe. Si ya existe, le da el rol indicado y lo reactiva, pero no toca
 * su contraseña: el comando se puede repetir sin pisar la que haya puesto la persona.
 */
export async function ensureUser(input: UserInput): Promise<"created" | "updated"> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } })

  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: { role: input.role, banned: false, banReason: null, banExpires: null },
    })
    return "updated"
  }

  await createUserWithPassword(input)
  return "created"
}
