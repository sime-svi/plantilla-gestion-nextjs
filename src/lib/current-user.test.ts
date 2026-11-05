import { describe, expect, it } from "vitest"
import { isAdmin, parseRole, toCurrentUser } from "@/lib/current-user"

describe("parseRole", () => {
  it("reconoce el rol de administrador", () => {
    expect(parseRole("admin")).toBe("admin")
  })

  it("trata un rol vacío o desconocido como el de menos permisos", () => {
    expect(parseRole("user")).toBe("user")
    expect(parseRole(null)).toBe("user")
    expect(parseRole(undefined)).toBe("user")
    expect(parseRole("ADMIN")).toBe("user")
    expect(parseRole("superadmin")).toBe("user")
  })
})

describe("toCurrentUser", () => {
  it("se queda solo con los datos que necesita la aplicación", () => {
    const record = {
      id: "0193a1f2-7c4e-7b2a-9f10-3d5e8c1a2b3c",
      name: "Ana",
      email: "ana@empresa.es",
      role: "admin",
      banned: false,
      image: null,
    }

    expect(toCurrentUser(record)).toEqual({
      id: "0193a1f2-7c4e-7b2a-9f10-3d5e8c1a2b3c",
      name: "Ana",
      email: "ana@empresa.es",
      role: "admin",
    })
  })
})

describe("isAdmin", () => {
  it("solo es cierto para el rol de administrador", () => {
    const base = { id: "1", name: "Ana", email: "ana@empresa.es" }
    expect(isAdmin({ ...base, role: "admin" })).toBe(true)
    expect(isAdmin({ ...base, role: "user" })).toBe(false)
  })
})
