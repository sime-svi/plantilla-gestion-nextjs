import { NextRequest } from "next/server"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { CurrentUser } from "@/lib/current-user"
import { NotFoundError } from "@/lib/errors"
import { getCurrentUser } from "@/server/auth/session"
import { withApi } from "@/server/with-api"

vi.mock("@/server/auth/session", () => ({ getCurrentUser: vi.fn() }))
vi.mock("@/server/logger", () => ({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }))

const user: CurrentUser = { id: "u1", name: "Ana", email: "ana@empresa.es", role: "user" }
const request = new NextRequest("http://localhost/api/clientes/c1")
const context = { params: Promise.resolve({ id: "c1" }) }

describe("withApi", () => {
  beforeEach(() => {
    vi.mocked(getCurrentUser).mockReset()
  })

  it("sin sesión responde 401 sin ejecutar la ruta", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null)
    const handler = vi.fn()

    const response = await withApi(handler)(request, context)

    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({
      ok: false,
      error: { code: "UNAUTHORIZED", message: "Tienes que iniciar sesión" },
    })
    expect(handler).not.toHaveBeenCalled()
  })

  it("con sesión responde 200 con los datos y pasa los parámetros de la ruta", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(user)

    const response = await withApi<{ id: string }, { id: string }>(async ({ params }) => ({
      id: params.id,
    }))(request, context)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true, data: { id: "c1" } })
  })

  it("un error esperado sale con su código HTTP", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(user)

    const response = await withApi(async () => {
      throw new NotFoundError("Ese cliente no existe")
    })(request, context)

    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({
      ok: false,
      error: { code: "NOT_FOUND", message: "Ese cliente no existe" },
    })
  })

  it("un error inesperado responde 500 sin detalles internos", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(user)

    const response = await withApi(async () => {
      throw new Error("relation clientes does not exist")
    })(request, context)

    expect(response.status).toBe(500)
    const body = await response.json()
    expect(body.error.code).toBe("INTERNAL")
    expect(body.error.message).not.toContain("relation")
  })
})
