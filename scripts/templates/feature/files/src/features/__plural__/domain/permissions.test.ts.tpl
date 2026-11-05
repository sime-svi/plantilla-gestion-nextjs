import { describe, expect, it } from "vitest"
import { canDelete{{Singular}} } from "@/features/{{plural}}/domain/permissions"
import type { CurrentUser } from "@/lib/current-user"

const admin: CurrentUser = { id: "a1", name: "Ana", email: "ana@empresa.es", role: "admin" }
const user: CurrentUser = { id: "u1", name: "Luis", email: "luis@empresa.es", role: "user" }

describe("permisos de {{etiqueta}}", () => {
  it("solo un administrador borra", () => {
    expect(canDelete{{Singular}}(admin)).toBe(true)
    expect(canDelete{{Singular}}(user)).toBe(false)
  })
})
