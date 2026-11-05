import { describe, expect, it } from "vitest"
import {
  createUser,
  resetUserPassword,
  setUserActive,
  updateUser,
} from "@/features/users/server/service"
import { ForbiddenError, ValidationError } from "@/lib/errors"
import { auth } from "@/server/auth/auth"
import { prisma } from "@/server/db/prisma"
import { createTestUser } from "@tests/integration/factories"

async function passwordMatches(userId: string, password: string): Promise<boolean> {
  const account = await prisma.account.findFirstOrThrow({
    where: { userId, providerId: "credential" },
  })
  const context = await auth.$context
  return context.password.verify({ password, hash: account.password ?? "" })
}

async function openSession(userId: string, token: string): Promise<void> {
  await prisma.session.create({
    data: { userId, token, expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
  })
}

describe("alta de usuarios", () => {
  it("un administrador da de alta un usuario que puede entrar con su contraseña", async () => {
    const admin = await createTestUser({ role: "admin" })

    const { id } = await createUser(admin, {
      name: "Luis",
      email: "luis@empresa.es",
      role: "user",
      password: "una-clave-segura",
    })

    const created = await prisma.user.findUniqueOrThrow({ where: { id } })
    expect(created).toMatchObject({ name: "Luis", email: "luis@empresa.es", role: "user" })
    expect(await passwordMatches(id, "una-clave-segura")).toBe(true)
  })

  it("no admite dos usuarios con el mismo correo y lo dice en el campo", async () => {
    const admin = await createTestUser({ role: "admin" })
    await createTestUser({ email: "luis@empresa.es" })

    const attempt = createUser(admin, {
      name: "Otro Luis",
      email: "luis@empresa.es",
      role: "user",
      password: "una-clave-segura",
    })

    await expect(attempt).rejects.toBeInstanceOf(ValidationError)
    await expect(attempt).rejects.toMatchObject({
      fieldErrors: { email: ["Ya hay un usuario con este correo"] },
    })
  })

  it("un usuario normal no puede dar de alta usuarios", async () => {
    const user = await createTestUser()

    await expect(
      createUser(user, { name: "X", email: "x@empresa.es", role: "admin", password: "12345678" }),
    ).rejects.toBeInstanceOf(ForbiddenError)
  })
})

describe("edición de usuarios", () => {
  it("un administrador cambia el nombre y el rol de otro", async () => {
    const admin = await createTestUser({ role: "admin" })
    const user = await createTestUser()

    await updateUser(admin, { id: user.id, name: "Luis García", role: "admin" })

    expect(await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).toMatchObject({
      name: "Luis García",
      role: "admin",
    })
  })

  it("un administrador no puede quitarse su propio rol, pero sí cambiarse el nombre", async () => {
    const admin = await createTestUser({ role: "admin" })

    await expect(
      updateUser(admin, { id: admin.id, name: admin.name, role: "user" }),
    ).rejects.toBeInstanceOf(ForbiddenError)

    await updateUser(admin, { id: admin.id, name: "Ana Pérez", role: "admin" })
    expect((await prisma.user.findUniqueOrThrow({ where: { id: admin.id } })).name).toBe(
      "Ana Pérez",
    )
  })
})

describe("desactivar y reactivar", () => {
  it("desactivar cierra al momento todas las sesiones del usuario", async () => {
    const admin = await createTestUser({ role: "admin" })
    const user = await createTestUser()
    await openSession(user.id, "sesion-portatil")
    await openSession(user.id, "sesion-movil")

    await setUserActive(admin, { id: user.id, active: false })

    expect(await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).toMatchObject({
      banned: true,
    })
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0)
  })

  it("reactivar le devuelve el acceso", async () => {
    const admin = await createTestUser({ role: "admin" })
    const user = await createTestUser()
    await setUserActive(admin, { id: user.id, active: false })

    await setUserActive(admin, { id: user.id, active: true })

    expect(await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).toMatchObject({
      banned: false,
      banReason: null,
    })
  })

  it("un administrador no puede desactivarse a sí mismo", async () => {
    const admin = await createTestUser({ role: "admin" })

    await expect(setUserActive(admin, { id: admin.id, active: false })).rejects.toBeInstanceOf(
      ForbiddenError,
    )
  })
})

describe("cambio de contraseña por un administrador", () => {
  it("la nueva vale, la anterior no, y se cierran las sesiones abiertas", async () => {
    const admin = await createTestUser({ role: "admin" })
    const user = await createTestUser({ password: "la-de-antes-1" })
    await openSession(user.id, "sesion-abierta")

    await resetUserPassword(admin, { id: user.id, password: "la-de-ahora-2" })

    expect(await passwordMatches(user.id, "la-de-ahora-2")).toBe(true)
    expect(await passwordMatches(user.id, "la-de-antes-1")).toBe(false)
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0)
  })

  it("su propia contraseña no la cambia aquí, sino desde Mi cuenta", async () => {
    const admin = await createTestUser({ role: "admin" })

    await expect(
      resetUserPassword(admin, { id: admin.id, password: "otra-clave-1" }),
    ).rejects.toBeInstanceOf(ForbiddenError)
  })
})
