import { describe, expect, it } from "vitest"
import { find{{Singular}}, list{{Plural}} } from "@/features/{{plural}}/server/queries"
import { prisma } from "@/server/db/prisma"
import { createTestUser } from "@tests/integration/factories"

describe("listado de {{etiqueta}}", () => {
  it("busca por nombre y no enseña los borrados", async () => {
    const user = await createTestUser()
    await prisma.{{singularCamel}}.createMany({
      data: [{ nombre: "Alfa" }, { nombre: "Beta" }, { nombre: "Alfa 2", deletedAt: new Date() }],
    })

    const result = await list{{Plural}}(user, { q: "alfa" })

    expect(result.items.map((item) => item.nombre)).toEqual(["Alfa"])
  })
})

describe("ficha", () => {
  it("no existe si está borrad{{o}} o si el identificador no es válido", async () => {
    const user = await createTestUser()
    const { id } = await prisma.{{singularCamel}}.create({
      data: { nombre: "Alfa", deletedAt: new Date() },
    })

    expect(await find{{Singular}}(user, id)).toBeNull()
    expect(await find{{Singular}}(user, "no-es-un-uuid")).toBeNull()
  })
})
