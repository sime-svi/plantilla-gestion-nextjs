import { describe, expect, it } from "vitest"
import type { Create{{Singular}}Input } from "@/features/{{plural}}/domain/schemas"
import {
  create{{Singular}},
  delete{{Singular}},
  update{{Singular}},
} from "@/features/{{plural}}/server/service"
import { ForbiddenError } from "@/lib/errors"
import { prisma } from "@/server/db/prisma"
import { createTestUser } from "@tests/integration/factories"

const datos: Create{{Singular}}Input = { nombre: "Alfa", notas: null }

describe("{{etiqueta}}", () => {
  it("cualquier usuario da de alta y edita", async () => {
    const user = await createTestUser()
    const { id } = await create{{Singular}}(user, datos)

    await update{{Singular}}(user, { id, nombre: "Beta", notas: "Con notas" })

    expect(await prisma.{{singularCamel}}.findUniqueOrThrow({ where: { id } })).toMatchObject({
      nombre: "Beta",
      notas: "Con notas",
    })
  })

  it("un administrador borra: deja de existir para la aplicación, pero se conserva", async () => {
    const admin = await createTestUser({ role: "admin" })
    const { id } = await create{{Singular}}(admin, datos)

    await delete{{Singular}}(admin, { id })

    const stored = await prisma.{{singularCamel}}.findUniqueOrThrow({ where: { id } })
    expect(stored.deletedAt).toBeInstanceOf(Date)
    await expect(update{{Singular}}(admin, { ...datos, id })).rejects.toMatchObject({
      code: "NOT_FOUND",
    })
  })

  it("quien no es administrador no puede borrar", async () => {
    const user = await createTestUser()
    const { id } = await create{{Singular}}(user, datos)

    await expect(delete{{Singular}}(user, { id })).rejects.toBeInstanceOf(ForbiddenError)
  })
})
