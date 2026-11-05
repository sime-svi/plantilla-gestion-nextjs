import "server-only"
import { Prisma } from "@/generated/prisma/client"

/**
 * Violación de una restricción UNIQUE. Comprobar antes de insertar no basta: dos peticiones a la
 * vez pueden pasar la comprobación, y la base de datos rechaza la segunda con este error.
 */
export function isUniqueConstraintError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002"
}
