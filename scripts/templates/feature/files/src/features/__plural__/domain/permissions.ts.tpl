import { type CurrentUser, isAdmin } from "@/lib/current-user"

// Quién puede qué con {{etiqueta}}. Para empezar, ver, dar de alta y editar está al alcance de
// cualquier usuario con sesión (las páginas y las acciones la exigen), y borrar, solo de un
// administrador. Las reglas nuevas se añaden aquí como funciones canX y se exigen en service.ts.

export function canDelete{{Singular}}(actor: CurrentUser): boolean {
  return isAdmin(actor)
}
