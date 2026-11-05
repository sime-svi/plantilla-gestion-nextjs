// Bases de datos de las pruebas: la de desarrollo con un sufijo en el nombre, en el mismo
// PostgreSQL. `_test` es la de los tests de integración y `_e2e`, la de las pruebas de extremo a
// extremo. Las dos se vacían en cada ejecución, así que el sufijo es obligatorio: nunca se puede
// apuntar por error a la base de datos de desarrollo.

export type TestDatabaseSuffix = "_test" | "_e2e"

export function testDatabaseUrl(
  developmentUrl: string | undefined,
  suffix: TestDatabaseSuffix,
): string {
  if (!developmentUrl) {
    throw new Error("Falta DATABASE_URL: copia .env.example como .env y levanta la base de datos")
  }
  const url = new URL(developmentUrl)
  const name = url.pathname.replace(/^\//, "")
  url.pathname = `/${name.endsWith(suffix) ? name : `${name}${suffix}`}`
  return url.toString()
}

export function assertTestDatabase(url: string, suffix: TestDatabaseSuffix): void {
  if (!new URL(url).pathname.endsWith(suffix)) {
    throw new Error(`Las pruebas solo se ejecutan contra una base *${suffix}: ${url}`)
  }
}
