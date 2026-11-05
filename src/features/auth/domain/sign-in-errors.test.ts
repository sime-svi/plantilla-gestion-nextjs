import { describe, expect, it } from "vitest"
import { signInSchema } from "@/features/auth/domain/schemas"
import { signInErrorMessage } from "@/features/auth/domain/sign-in-errors"

describe("signInErrorMessage", () => {
  it("no distingue un correo inexistente de una contraseña incorrecta", () => {
    expect(signInErrorMessage({ code: "INVALID_EMAIL_OR_PASSWORD", status: 401 })).toBe(
      "Correo o contraseña incorrectos.",
    )
  })

  it("avisa de que el usuario está desactivado", () => {
    expect(signInErrorMessage({ code: "BANNED_USER", status: 403 })).toBe(
      "Tu usuario está desactivado. Habla con un administrador.",
    )
  })

  it("pide esperar cuando se supera el límite de intentos", () => {
    expect(signInErrorMessage({ status: 429 })).toBe(
      "Demasiados intentos. Espera un minuto antes de volver a probar.",
    )
  })

  it("da un mensaje genérico ante cualquier otro error", () => {
    expect(signInErrorMessage({ code: "ALGO_NUEVO", status: 500 })).toBe(
      "No se ha podido iniciar sesión. Inténtalo de nuevo.",
    )
  })
})

describe("signInSchema", () => {
  it("limpia el correo antes de validarlo", () => {
    expect(signInSchema.parse({ email: "  Ana@Empresa.ES ", password: "x" })).toEqual({
      email: "ana@empresa.es",
      password: "x",
    })
  })

  it("explica en castellano qué falta", () => {
    const result = signInSchema.safeParse({ email: "", password: "" })
    expect(result.success).toBe(false)
    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      "Escribe un correo válido",
      "Escribe la contraseña",
    ])
  })
})
