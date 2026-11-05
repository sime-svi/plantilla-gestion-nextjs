import { execSync } from "node:child_process"
import { config } from "dotenv"
import { assertTestDatabase, testDatabaseUrl } from "../database"

// Una vez por ejecución: aplica las migraciones pendientes a la base de datos de pruebas (y la crea
// si no existe), así que los tests siempre corren contra el esquema actual. Aquí no se borra nada:
// el vaciado de las tablas lo hace setup.ts antes de cada test, y solo en una base *_test.
//
// Si se edita una migración ya aplicada, `migrate deploy` se niega a seguir. Entonces se borra la
// base de pruebas, que se recrea sola en la siguiente ejecución:
//   docker compose exec db sh -c 'dropdb -U "$POSTGRES_USER" "${POSTGRES_DB}_test"'
export default function setup(): void {
  config({ quiet: true })
  const url = testDatabaseUrl(process.env.DATABASE_URL, "_test")
  assertTestDatabase(url, "_test")

  try {
    execSync("pnpm exec prisma migrate deploy", {
      env: { ...process.env, DATABASE_URL: url },
      stdio: "pipe",
    })
  } catch (error) {
    const detail =
      error instanceof Error && "stderr" in error ? String(error.stderr) : String(error)
    throw new Error(
      `No se ha podido preparar la base de datos de pruebas. ¿Está levantada (pnpm db:up)?\n${detail}`,
    )
  }
}
