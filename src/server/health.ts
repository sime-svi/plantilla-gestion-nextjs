import "server-only"
import { prisma } from "@/server/db/prisma"
import { logger } from "@/server/logger"

export async function isDatabaseReachable(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`
    return true
  } catch (error) {
    logger.error("health.database_unreachable", { error })
    return false
  }
}
