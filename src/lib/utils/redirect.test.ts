import { describe, expect, it } from "vitest"
import { safeRedirectPath } from "@/lib/utils/redirect"

describe("safeRedirectPath", () => {
  it("acepta rutas internas con sus parámetros", () => {
    expect(safeRedirectPath("/clientes")).toBe("/clientes")
    expect(safeRedirectPath("/clientes/42?pestana=notas#historial")).toBe(
      "/clientes/42?pestana=notas#historial",
    )
  })

  it("usa la ruta por defecto si no hay dirección", () => {
    expect(safeRedirectPath(undefined)).toBe("/")
    expect(safeRedirectPath(null)).toBe("/")
    expect(safeRedirectPath("")).toBe("/")
    expect(safeRedirectPath(undefined, "/inicio")).toBe("/inicio")
  })

  it.each([
    "https://otra-web.com",
    "//otra-web.com",
    "/\\otra-web.com",
    "javascript:alert(1)",
    "clientes",
  ])("rechaza %s", (value) => {
    expect(safeRedirectPath(value)).toBe("/")
  })
})
