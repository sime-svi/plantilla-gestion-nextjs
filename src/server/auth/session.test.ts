import { beforeEach, describe, expect, it, vi } from "vitest"
import { auth } from "@/server/auth/auth"
import { getCurrentUser, requireAdmin, requireUser } from "@/server/auth/session"

vi.mock("next/headers", () => ({ headers: vi.fn(async () => new Headers()) }))
vi.mock("@/server/auth/auth", () => ({ auth: { api: { getSession: vi.fn() } } }))

const getSession = vi.mocked(auth.api.getSession)

function sessionFor(user: { role?: string | null; banned?: boolean | null }) {
  return {
    session: { id: "s1", userId: "u1" },
    user: { id: "u1", name: "Ana", email: "ana@empresa.es", ...user },
  } as unknown as Awaited<ReturnType<typeof auth.api.getSession>>
}

describe("sesión", () => {
  beforeEach(() => {
    getSession.mockReset()
  })

  it("sin sesión no hay usuario", async () => {
    getSession.mockResolvedValue(null)
    expect(await getCurrentUser()).toBeNull()
  })

  it("un usuario desactivado no cuenta como sesión válida", async () => {
    getSession.mockResolvedValue(sessionFor({ role: "user", banned: true }))
    expect(await getCurrentUser()).toBeNull()
  })

  it("devuelve el usuario con su rol", async () => {
    getSession.mockResolvedValue(sessionFor({ role: "admin", banned: false }))
    expect(await getCurrentUser()).toEqual({
      id: "u1",
      name: "Ana",
      email: "ana@empresa.es",
      role: "admin",
    })
  })

  it("requireUser manda al login si no hay sesión", async () => {
    getSession.mockResolvedValue(null)
    await expect(requireUser()).rejects.toMatchObject({
      digest: expect.stringContaining("NEXT_REDIRECT;replace;/login"),
    })
  })

  it("requireAdmin responde como si la página no existiera a quien no es administrador", async () => {
    getSession.mockResolvedValue(sessionFor({ role: "user" }))
    await expect(requireAdmin()).rejects.toMatchObject({
      digest: expect.stringContaining("404"),
    })
  })

  it("requireAdmin deja pasar al administrador", async () => {
    getSession.mockResolvedValue(sessionFor({ role: "admin" }))
    expect(await requireAdmin()).toMatchObject({ id: "u1", role: "admin" })
  })
})
