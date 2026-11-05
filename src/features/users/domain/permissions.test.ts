import { describe, expect, it } from "vitest"
import {
  canChangeRoleOf,
  canDeactivate,
  canManageUsers,
  canResetPasswordOf,
} from "@/features/users/domain/permissions"
import type { CurrentUser } from "@/lib/current-user"

const admin: CurrentUser = { id: "a1", name: "Ana", email: "ana@empresa.es", role: "admin" }
const user: CurrentUser = { id: "u1", name: "Luis", email: "luis@empresa.es", role: "user" }

describe("permisos de usuarios", () => {
  it("solo un administrador gestiona usuarios", () => {
    expect(canManageUsers(admin)).toBe(true)
    expect(canManageUsers(user)).toBe(false)
  })

  it.each([
    ["cambiar el rol", canChangeRoleOf],
    ["desactivar", canDeactivate],
    ["cambiar la contraseña", canResetPasswordOf],
  ])("un administrador puede %s a otro, pero no a sí mismo", (_, can) => {
    expect(can(admin, "otro")).toBe(true)
    expect(can(admin, admin.id)).toBe(false)
  })

  it.each([canChangeRoleOf, canDeactivate, canResetPasswordOf])(
    "un usuario normal no puede hacerlo con nadie",
    (can) => {
      expect(can(user, "otro")).toBe(false)
    },
  )
})
