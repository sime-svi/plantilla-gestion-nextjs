import { afterAll, beforeEach } from "vitest"
import { prisma } from "@/server/db/prisma"
import { assertTestDatabase } from "../database"

// Cada test empieza con todas las tablas vacías, salvo la de migraciones de Prisma: ningún test
// depende de lo que dejó otro.
beforeEach(async () => {
  // Segunda barrera, además de la de global-setup.ts: nunca se vacía una base que no sea *_test.
  assertTestDatabase(process.env.DATABASE_URL ?? "", "_test")
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'
  `
  if (tables.length === 0) return
  const list = tables.map(({ tablename }) => `"public"."${tablename}"`).join(", ")
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${list} RESTART IDENTITY CASCADE`)
})

afterAll(async () => {
  await prisma.$disconnect()
})
