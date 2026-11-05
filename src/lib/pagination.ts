import { z } from "zod"

export const PAGE_SIZE = 20

// Los parámetros de un listado llegan en la URL, así que se escriben a mano y pueden venir mal
// o repetidos (?page=2&page=3). Un valor que no sirve no da error: se usa el de por defecto.
const firstValue = (value: unknown) => (Array.isArray(value) ? value[0] : value)

export const listParamsSchema = z.object({
  q: z
    .preprocess(firstValue, z.string().trim().max(100).optional().catch(undefined))
    .transform((value) => value || undefined),
  page: z.preprocess(firstValue, z.coerce.number().int().min(1).max(10_000).catch(1)),
})

export type ListParams = z.infer<typeof listParamsSchema>

export function parseListParams(searchParams: unknown): ListParams {
  return listParamsSchema.parse(searchParams ?? {})
}

export type Paginated<T> = {
  items: T[]
  total: number
  page: number
  pageCount: number
}

/** skip y take de Prisma para una página. */
export function pageRange(page: number, pageSize = PAGE_SIZE): { skip: number; take: number } {
  return { skip: (page - 1) * pageSize, take: pageSize }
}

export function toPaginated<T>(
  items: T[],
  total: number,
  page: number,
  pageSize = PAGE_SIZE,
): Paginated<T> {
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / pageSize)) }
}
