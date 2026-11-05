import { execFileSync } from "node:child_process"
import { config } from "dotenv"
import { assertTestDatabase, testDatabaseUrl } from "../database"

// Vacía todas las tablas salvo la de migraciones. PostgreSQL no tiene una orden para vaciarlo
// todo, así que se recorren las tablas del esquema y se vacía una a una.
const TRUNCATE_ALL = `
DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'
  LOOP
    EXECUTE format('TRUNCATE TABLE %I RESTART IDENTITY CASCADE', t.tablename);
  END LOOP;
END $$;
`

// Antes de cada ejecución, la base de datos de estas pruebas se crea si no existe, recibe las
// migraciones, se vacía y se llena con los usuarios de prueba de prisma/seed.ts. Cada ejecución
// empieza igual, sin restos de la anterior.
export default function globalSetup(): void {
  config({ quiet: true })
  const url = testDatabaseUrl(process.env.DATABASE_URL, "_e2e")
  assertTestDatabase(url, "_e2e")

  const run = (args: string[], input?: string) =>
    execFileSync("pnpm", ["exec", ...args], {
      env: { ...process.env, DATABASE_URL: url },
      input,
      stdio: "pipe",
    })

  try {
    run(["prisma", "migrate", "deploy"])
    run(["prisma", "db", "execute", "--stdin"], TRUNCATE_ALL)
    run(["tsx", "--conditions=react-server", "prisma/seed.ts"])
  } catch (error) {
    const detail =
      error instanceof Error && "stderr" in error ? String(error.stderr) : String(error)
    throw new Error(
      `No se ha podido preparar la base de datos de las pruebas. ¿Está levantada (pnpm db:up)?\n${detail}`,
    )
  }
}
