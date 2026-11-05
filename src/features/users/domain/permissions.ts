import { type CurrentUser, isAdmin } from "@/lib/current-user"

/** Solo un administrador gestiona usuarios. */
export function canManageUsers(actor: CurrentUser): boolean {
  return isAdmin(actor)
}

// Un administrador no puede quitarse su propio rol ni desactivarse: la aplicación podría quedarse
// sin nadie que la administre. Tampoco cambia aquí su propia contraseña: lo hace desde "Mi
// cuenta", que le pide la actual y no le cierra la sesión.

export function canChangeRoleOf(actor: CurrentUser, userId: string): boolean {
  return isAdmin(actor) && actor.id !== userId
}

export function canDeactivate(actor: CurrentUser, userId: string): boolean {
  return isAdmin(actor) && actor.id !== userId
}

export function canResetPasswordOf(actor: CurrentUser, userId: string): boolean {
  return isAdmin(actor) && actor.id !== userId
}
