// Crea el esqueleto de un módulo nuevo a partir de las plantillas de scripts/templates/feature:
// dominio, servidor, componentes, páginas, tests, modelo de Prisma y entrada en el menú.
//   pnpm gen:feature proveedores proveedor
//   pnpm gen:feature "líneas de pedido" "línea de pedido" --femenino
import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { parseArgs } from "node:util"
import {
  appendModel,
  type FeatureNames,
  featureNames,
  insertNavEntry,
  renderFeatureFiles,
} from "./lib/feature-generator"

const SCHEMA = "prisma/schema.prisma"
const NAVIGATION = "src/config/navigation.ts"
// Rutas que ya usa la aplicación o que Next reserva.
const RESERVED = new Set(["api", "login", "cuenta", "usuarios", "auth", "users"])

const USAGE = `Uso: pnpm gen:feature <plural> <singular> [--femenino]

  pnpm gen:feature proveedores proveedor
  pnpm gen:feature "líneas de pedido" "línea de pedido" --femenino

El plural y el singular se escriben como se dicen, con tildes: de ahí salen la carpeta y la URL
(sin tildes) y los textos de la interfaz (con ellas). --femenino ajusta los textos (nueva, la...).`

function assertFree(names: FeatureNames): void {
  const taken = [
    `src/features/${names.plural}`,
    `src/app/(app)/${names.plural}`,
    `src/app/(auth)/${names.plural}`,
  ].filter((dir) => existsSync(dir))
  if (RESERVED.has(names.plural)) taken.push(`/${names.plural} (ruta reservada)`)
  if (taken.length > 0) {
    throw new Error(`Ese nombre ya está en uso:\n${taken.map((item) => `  ${item}`).join("\n")}`)
  }
}

function run(command: string, args: string[]): void {
  execFileSync(command, args, { stdio: "inherit" })
}

function main(): void {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { femenino: { type: "boolean", default: false } },
  })
  const [plural, singular] = positionals
  if (!plural || !singular || positionals.length > 2) {
    console.error(USAGE)
    process.exitCode = 1
    return
  }

  const names = featureNames(plural, singular, values.femenino)
  assertFree(names)

  // Primero todo lo que puede fallar sin escribir nada: si algo no cuadra, no queda nada a medias.
  const files = renderFeatureFiles(names)
  const schema = appendModel(readFileSync(SCHEMA, "utf8"), names)
  const navigation = insertNavEntry(readFileSync(NAVIGATION, "utf8"), names)

  for (const file of files) {
    mkdirSync(path.dirname(file.path), { recursive: true })
    writeFileSync(file.path, file.content)
  }
  writeFileSync(SCHEMA, schema)
  writeFileSync(NAVIGATION, navigation)

  run("pnpm", [
    "exec",
    "prettier",
    "--write",
    "--log-level",
    "warn",
    NAVIGATION,
    ...files.map((file) => file.path),
  ])
  run("pnpm", ["exec", "prisma", "format"])
  run("pnpm", ["exec", "prisma", "generate"])

  console.log(`
Módulo ${names.plural} creado:
  src/features/${names.plural}/      dominio, servidor, componentes y tests
  src/app/(app)/${names.plural}/     listado y ficha
  ${SCHEMA}         modelo ${names.Singular}, con nombre y notas
  ${NAVIGATION}     entrada "${names.Etiqueta}" en el menú

Siguientes pasos:
  1. Añade al modelo ${names.Singular} los campos que necesite, y a sus esquemas, tipos y componentes.
  2. pnpm db:migrate --name ${names.table}
  3. Cambia el icono del menú (FolderIcon) por uno que lo represente.
  4. pnpm check`)
}

try {
  main()
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
