import { describe, expect, it } from "vitest"
import { isPublicPath } from "@/lib/public-paths"

describe("isPublicPath", () => {
  it.each(["/login", "/api/auth/sign-in/email", "/api/auth", "/api/health"])(
    "%s es pública",
    (pathname) => {
      expect(isPublicPath(pathname)).toBe(true)
    },
  )

  it.each(["/", "/clientes", "/login/otra", "/api/clientes", "/api/authx", "/api/healthz"])(
    "%s exige sesión",
    (pathname) => {
      expect(isPublicPath(pathname)).toBe(false)
    },
  )
})
