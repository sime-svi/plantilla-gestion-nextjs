import "server-only"
import {
  canChangeRoleOf,
  canDeactivate,
  canManageUsers,
  canResetPasswordOf,
} from "@/features/users/domain/permissions"
import type {
  CreateUserInput,
  ResetUserPasswordInput,
  SetUserActiveInput,
  UpdateUserInput,
} from "@/features/users/domain/schemas"
import { type CurrentUser, parseRole } from "@/lib/current-user"
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors"
import { createUserWithPassword, setUserPassword } from "@/server/auth/accounts"
import { isUniqueConstraintError } from "@/server/db/errors"
import { prisma } from "@/server/db/prisma"

function duplicateEmailError(): ValidationError {
  return new ValidationError(undefined, { email: ["Ya hay un usuario con este correo"] })
}

function assertCanManage(actor: CurrentUser): void {
  if (!canManageUsers(actor)) {
    throw new ForbiddenError("Solo un administrador puede gestionar usuarios")
  }
}

async function findUserOrThrow(id: string) {
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } })
  if (!user) throw new NotFoundError("Ese usuario no existe")
  return user
}

export async function createUser(
  actor: CurrentUser,
  input: CreateUserInput,
): Promise<{ id: string }> {
  assertCanManage(actor)

  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  })
  if (existing) throw duplicateEmailError()

  try {
    return await createUserWithPassword(input)
  } catch (error) {
    if (isUniqueConstraintError(error)) throw duplicateEmailError()
    throw error
  }
}

export async function updateUser(actor: CurrentUser, input: UpdateUserInput): Promise<void> {
  assertCanManage(actor)
  const user = await findUserOrThrow(input.id)

  if (parseRole(user.role) !== input.role && !canChangeRoleOf(actor, input.id)) {
    throw new ForbiddenError("No puedes cambiar tu propio rol")
  }

  await prisma.user.update({
    where: { id: input.id },
    data: { name: input.name, role: input.role },
  })
}

/** Desactivar cierra además todas las sesiones del usuario: deja de estar dentro al momento. */
export async function setUserActive(actor: CurrentUser, input: SetUserActiveInput): Promise<void> {
  assertCanManage(actor)
  if (!input.active && !canDeactivate(actor, input.id)) {
    throw new ForbiddenError("No puedes desactivarte a ti mismo")
  }
  await findUserOrThrow(input.id)

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: input.id },
      data: input.active
        ? { banned: false, banReason: null, banExpires: null }
        : { banned: true, banReason: `Desactivado por ${actor.name}` },
    })
    if (!input.active) await tx.session.deleteMany({ where: { userId: input.id } })
  })
}

/** La contraseña nueva cierra las sesiones del usuario: quien la conociera antes, deja de estar dentro. */
export async function resetUserPassword(
  actor: CurrentUser,
  input: ResetUserPasswordInput,
): Promise<void> {
  assertCanManage(actor)
  if (!canResetPasswordOf(actor, input.id)) {
    throw new ForbiddenError("Cambia tu propia contraseña desde Mi cuenta")
  }
  await findUserOrThrow(input.id)
  await setUserPassword(input.id, input.password)
}
