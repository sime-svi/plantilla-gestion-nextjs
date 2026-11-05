import "server-only"
import { canDelete{{Singular}} } from "@/features/{{plural}}/domain/permissions"
import type {
  Create{{Singular}}Input,
  Delete{{Singular}}Input,
  Update{{Singular}}Input,
} from "@/features/{{plural}}/domain/schemas"
import type { CurrentUser } from "@/lib/current-user"
import { ForbiddenError, NotFoundError } from "@/lib/errors"
import { prisma } from "@/server/db/prisma"

async function assertExists(id: string): Promise<void> {
  const found = await prisma.{{singularCamel}}.findFirst({
    where: { id, deletedAt: null },
    select: { id: true },
  })
  if (!found) throw new NotFoundError("{{Ese}} {{etiquetaSingular}} no existe")
}

export async function create{{Singular}}(
  _actor: CurrentUser,
  input: Create{{Singular}}Input,
): Promise<{ id: string }> {
  return prisma.{{singularCamel}}.create({
    data: { nombre: input.nombre, notas: input.notas },
    select: { id: true },
  })
}

export async function update{{Singular}}(
  _actor: CurrentUser,
  input: Update{{Singular}}Input,
): Promise<void> {
  await assertExists(input.id)
  await prisma.{{singularCamel}}.update({
    where: { id: input.id },
    data: { nombre: input.nombre, notas: input.notas },
  })
}

/** Borrado lógico (ADR-008): deja de aparecer, pero sus datos se conservan. */
export async function delete{{Singular}}(
  actor: CurrentUser,
  input: Delete{{Singular}}Input,
): Promise<void> {
  if (!canDelete{{Singular}}(actor)) {
    throw new ForbiddenError("Solo un administrador puede borrar {{etiqueta}}")
  }
  await assertExists(input.id)
  await prisma.{{singularCamel}}.update({ where: { id: input.id }, data: { deletedAt: new Date() } })
}
