import { describe, expect, it } from "vitest"
import { listUsers } from "@/features/users/server/queries"
import { ForbiddenError } from "@/lib/errors"
import { PAGE_SIZE } from "@/lib/pagination"
import { prisma } from "@/server/db/prisma"
import { createTestUser } from "@tests/integration/factories"

describe("listado de usuarios", () => {
  it("busca por nombre o correo sin distinguir mayúsculas", async () => {
    const admin = await createTestUser({ role: "admin", name: "Admin" })
    await createTestUser({ name: "Ana López", email: "ana@empresa.es" })
    await createTestUser({ name: "Luis", email: "luis.ANA@empresa.es" })
    await createTestUser({ name: "Marta", email: "marta@empresa.es" })

    const result = await listUsers(admin, { q: "ana" })

    expect(result.items.map((user) => user.name)).toEqual(["Ana López", "Luis"])
    expect(result.total).toBe(2)
  })

  it("devuelve los usuarios de página en página, ordenados por nombre", async () => {
    const admin = await createTestUser({ role: "admin", name: "Admin" })
    await prisma.user.createMany({
      data: Array.from({ length: PAGE_SIZE + 5 }, (_, index) => ({
        name: `Persona ${String(index).padStart(2, "0")}`,
        email: `persona${index}@empresa.es`,
      })),
    })

    const second = await listUsers(admin, { page: "2" })

    expect(second.total).toBe(PAGE_SIZE + 6)
    expect(second.pageCount).toBe(2)
    expect(second.items).toHaveLength(6)
    expect(second.items[0]?.name).toBe("Persona 19")
  })

  it("no enseña nunca la contraseña ni datos internos", async () => {
    const admin = await createTestUser({ role: "admin" })

    const [user] = (await listUsers(admin, {})).items

    expect(Object.keys(user ?? {}).sort()).toEqual([
      "active",
      "createdAt",
      "email",
      "id",
      "name",
      "role",
    ])
  })

  it("un usuario normal no puede ver la lista", async () => {
    const user = await createTestUser()

    await expect(listUsers(user, {})).rejects.toBeInstanceOf(ForbiddenError)
  })
})
