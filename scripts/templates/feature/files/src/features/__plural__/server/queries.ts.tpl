import "server-only"
import { cache } from "react"
import { z } from "zod"
import type { {{Singular}}Dto, {{Singular}}ListItemDto } from "@/features/{{plural}}/domain/types"
import type { Prisma } from "@/generated/prisma/client"
import type { CurrentUser } from "@/lib/current-user"
import { type Paginated, pageRange, parseListParams, toPaginated } from "@/lib/pagination"
import { prisma } from "@/server/db/prisma"

// Cualquier usuario con sesión ve {{etiqueta}} (domain/permissions.ts): las lecturas solo
// necesitan saber quién pide. Los borrados no salen nunca.

const listItemSelect = {
  id: true,
  nombre: true,
} satisfies Prisma.{{Singular}}Select

const detailSelect = {
  ...listItemSelect,
  notas: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.{{Singular}}Select

/** {{Etiqueta}} para el listado. `searchParams` son los de la URL: búsqueda y página. */
export async function list{{Plural}}(
  _actor: CurrentUser,
  searchParams: unknown,
): Promise<Paginated<{{Singular}}ListItemDto>> {
  const { q, page } = parseListParams(searchParams)
  const where: Prisma.{{Singular}}WhereInput = {
    deletedAt: null,
    ...(q ? { nombre: { contains: q, mode: "insensitive" } } : {}),
  }

  const [rows, total] = await prisma.$transaction([
    prisma.{{singularCamel}}.findMany({
      where,
      select: listItemSelect,
      orderBy: [{ nombre: "asc" }, { id: "asc" }],
      ...pageRange(page),
    }),
    prisma.{{singularCamel}}.count({ where }),
  ])

  return toPaginated(rows, total, page)
}

/**
 * La ficha, o null si no existe o está borrad{{o}}. `id` viene de la URL. Con el cache de React,
 * que solo dura la petición: la página y su título (generateMetadata) la piden una vez.
 */
export const find{{Singular}} = cache(
  async (_actor: CurrentUser, id: string): Promise<{{Singular}}Dto | null> => {
    // Un texto que no es un UUID haría fallar a PostgreSQL: para quien lo pide, no existe.
    if (!z.uuid().safeParse(id).success) return null
    return prisma.{{singularCamel}}.findFirst({ where: { id, deletedAt: null }, select: detailSelect })
  },
)
