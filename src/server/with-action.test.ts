import { redirect } from "next/navigation"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { z } from "zod"
import type { CurrentUser } from "@/lib/current-user"
import { ForbiddenError } from "@/lib/errors"
import { getCurrentUser } from "@/server/auth/session"
import { logger } from "@/server/logger"
import { withAction } from "@/server/with-action"

vi.mock("@/server/auth/session", () => ({ getCurrentUser: vi.fn() }))
vi.mock("@/server/logger", () => ({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }))

const user: CurrentUser = { id: "u1", name: "Ana", email: "ana@empresa.es", role: "user" }

const schema = z.object({
  nombre: z.string().trim().min(1, { error: "Escribe un nombre" }),
  notas: z.string().default(""),
})

describe("withAction", () => {
  beforeEach(() => {
    vi.mocked(getCurrentUser).mockReset()
    vi.mocked(logger.error).mockReset()
  })

  it("sin sesión no ejecuta la acción", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null)
    const handler = vi.fn()

    const result = await withAction(schema, handler)({ nombre: "Ana" })

    expect(result).toEqual({
      ok: false,
      error: { code: "UNAUTHORIZED", message: "Tienes que iniciar sesión" },
    })
    expect(handler).not.toHaveBeenCalled()
  })

  it("con datos no válidos devuelve los errores por campo y no ejecuta la acción", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(user)
    const handler = vi.fn()

    const result = await withAction(schema, handler)({ nombre: "   " })

    expect(result).toEqual({
      ok: false,
      error: {
        code: "VALIDATION",
        message: "Revisa los datos marcados",
        fieldErrors: { nombre: ["Escribe un nombre"] },
      },
    })
    expect(handler).not.toHaveBeenCalled()
  })

  it("pasa a la acción los datos ya validados y el usuario", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(user)
    const handler = vi.fn(async (input: { nombre: string; notas: string }) => ({
      id: "c1",
      ...input,
    }))

    const result = await withAction(schema, handler)({ nombre: "  Ana  " })

    expect(handler).toHaveBeenCalledWith({ nombre: "Ana", notas: "" }, user)
    expect(result).toEqual({ ok: true, data: { id: "c1", nombre: "Ana", notas: "" } })
  })

  it("un error esperado llega a la interfaz con su mensaje", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(user)

    const result = await withAction(schema, async () => {
      throw new ForbiddenError("Solo un administrador puede hacer esto")
    })({ nombre: "Ana" })

    expect(result).toEqual({
      ok: false,
      error: { code: "FORBIDDEN", message: "Solo un administrador puede hacer esto" },
    })
  })

  it("de un error inesperado solo enseña un código de seguimiento y lo registra", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(user)

    const result = await withAction(schema, async () => {
      throw new Error("connection refused at 10.0.0.5:5432")
    })({ nombre: "Ana" })

    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.error.code).toBe("INTERNAL")
    expect(result.error.message).not.toContain("10.0.0.5")
    const traceId = result.error.message.split("Código de seguimiento: ")[1]
    expect(logger.error).toHaveBeenCalledWith(
      "unexpected_error",
      expect.objectContaining({ traceId }),
    )
  })

  it("deja pasar redirect() para que Next haga la redirección", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(user)

    const action = withAction(schema, async () => redirect("/login"))

    await expect(action({ nombre: "Ana" })).rejects.toMatchObject({
      digest: expect.stringContaining("NEXT_REDIRECT"),
    })
  })
})
