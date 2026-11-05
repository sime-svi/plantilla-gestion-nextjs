import "server-only"
import type { Role } from "@/lib/current-user"
import { auth } from "@/server/auth/auth"
import { prisma } from "@/server/db/prisma"

// Operaciones sobre usuarios y contraseñas que no pasan por una sesión: las usan el módulo de
// usuarios (después de comprobar los permisos) y los scripts de la línea de comandos. Las
// contraseñas se cifran con el mismo algoritmo que comprueba Better Auth al entrar.

type NewUser = {
  name: string
  email: string
  role: Role
  password: string
}

async function hashPassword(password: string): Promise<string> {
  const context = await auth.$context
  return context.password.hash(password)
}

/** Crea el usuario y su cuenta de correo y contraseña a la vez: o las dos cosas, o ninguna. */
export async function createUserWithPassword(input: NewUser): Promise<{ id: string }> {
  const password = await hashPassword(input.password)

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { name: input.name, email: input.email, role: input.role, emailVerified: true },
      select: { id: true },
    })
    // En las cuentas de correo y contraseña, Better Auth usa el id del usuario como accountId.
    await tx.account.create({
      data: { userId: user.id, accountId: user.id, providerId: "credential", password },
    })
    return user
  })
}

/**
 * Pone una contraseña nueva y cierra todas las sesiones del usuario: quien la conociera antes
 * deja de estar dentro. Si el usuario no tenía cuenta de correo y contraseña, se le crea.
 */
export async function setUserPassword(userId: string, newPassword: string): Promise<void> {
  const password = await hashPassword(newPassword)

  await prisma.$transaction(async (tx) => {
    const updated = await tx.account.updateMany({
      where: { userId, providerId: "credential" },
      data: { password },
    })
    if (updated.count === 0) {
      await tx.account.create({
        data: { userId, accountId: userId, providerId: "credential", password },
      })
    }
    await tx.session.deleteMany({ where: { userId } })
  })
}

/** Cierra todas las sesiones abiertas de un usuario. */
export async function revokeUserSessions(userId: string): Promise<void> {
  await prisma.session.deleteMany({ where: { userId } })
}
