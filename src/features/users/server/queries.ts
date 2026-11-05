import "server-only"
import { canManageUsers } from "@/features/users/domain/permissions"
import type { UserDto } from "@/features/users/domain/types"
import type { Prisma } from "@/generated/prisma/client"
import { type CurrentUser, parseRole } from "@/lib/current-user"
import { ForbiddenError } from "@/lib/errors"
import { type Paginated, pageRange, parseListParams, toPaginated } from "@/lib/pagination"
import { prisma } from "@/server/db/prisma"

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  banned: true,
  createdAt: true,
} satisfies Prisma.UserSelect

function toUserDto(row: Prisma.UserGetPayload<{ select: typeof userSelect }>): UserDto {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: parseRole(row.role),
    active: !row.banned,
    createdAt: row.createdAt,
  }
}

/** Usuarios para la pantalla de gestión. `searchParams` son los de la URL: búsqueda y página. */
export async function listUsers(
  actor: CurrentUser,
  searchParams: unknown,
): Promise<Paginated<UserDto>> {
  if (!canManageUsers(actor)) throw new ForbiddenError()

  const { q, page } = parseListParams(searchParams)
  const where: Prisma.UserWhereInput = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
        ],
      }
    : {}

  const [rows, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: userSelect,
      // El id desempata: sin él, dos usuarios con el mismo nombre podrían cambiar de página.
      orderBy: [{ name: "asc" }, { id: "asc" }],
      ...pageRange(page),
    }),
    prisma.user.count({ where }),
  ])

  return toPaginated(rows.map(toUserDto), total, page)
}
