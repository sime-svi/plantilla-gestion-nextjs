// Crea un proyecto nuevo a partir de la plantilla, en otra carpeta (README.md):
//   pnpm nuevo-proyecto ../mi-app "Mi App"
// Copia lo guardado en git (sin node_modules ni .env), cambia los nombres técnicos, rehace la
// memoria, la bitácora y el README, genera su .env con un secreto propio y empieza su historial de
// git con un primer commit. La plantilla no se toca.
import { execFileSync } from "node:child_process"
import { randomBytes } from "node:crypto"
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import net from "node:net"
import path from "node:path"
import { parseArgs } from "node:util"
import {
  leftoverIdentifiers,
  projectClaudeMd,
  projectEnv,
  projectLogbook,
  projectMemory,
  projectNames,
  projectPackageJson,
  renameIdentifiers,
  renderProjectReadme,
} from "./lib/nuevo-proyecto"

const USAGE = `Uso: pnpm nuevo-proyecto <carpeta> ["Nombre en pantalla"]

  pnpm nuevo-proyecto ../mi-app "Mi App"

La carpeta no puede existir (o tiene que estar vacía) ni estar dentro de la plantilla. Su nombre,
en minúsculas y con guiones, es el nombre técnico del proyecto.`

// Lo que es de la plantilla y no de cada proyecto: el propio comando, el modelo de README y la
// licencia (cada proyecto decide la suya; los de clientes no tienen por qué ser MIT).
const TEMPLATE_ONLY = [
  "LICENSE",
  "scripts/nuevo-proyecto.ts",
  "scripts/lib/nuevo-proyecto.ts",
  "scripts/lib/nuevo-proyecto.test.ts",
  "scripts/templates/proyecto",
]

function isPortFree(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer()
    server.once("error", () => resolve(false))
    server.once("listening", () => server.close(() => resolve(true)))
    server.listen(port, "0.0.0.0")
  })
}

/** Un puerto libre para su PostgreSQL. Empieza en uno que depende del nombre, para que dos proyectos no elijan el mismo. */
async function freePort(slug: string): Promise<number> {
  const hash = [...slug].reduce((total, char) => (total * 31 + char.charCodeAt(0)) % 400, 0)
  for (let port = 55500 + hash; port < 56000; port++) {
    if (await isPortFree(port)) return port
  }
  throw new Error("No hay ningún puerto libre entre 55500 y 56000 para su PostgreSQL")
}

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)))
    .map((file) => file.split(path.sep).join("/"))
    .filter((file) => !file.startsWith(".git/"))
}

async function main(): Promise<void> {
  const { positionals } = parseArgs({ allowPositionals: true })
  const [target, displayName] = positionals
  if (!target || positionals.length > 2) {
    console.error(USAGE)
    process.exitCode = 1
    return
  }

  const templateDir = process.cwd()
  const projectDir = path.resolve(templateDir, target)
  if (projectDir === templateDir || projectDir.startsWith(templateDir + path.sep)) {
    throw new Error("La carpeta del proyecto no puede estar dentro de la plantilla")
  }
  if (existsSync(projectDir) && readdirSync(projectDir).length > 0) {
    throw new Error(`${target} ya existe y no está vacía`)
  }
  const names = projectNames(path.basename(projectDir), displayName)

  const pending = execFileSync("git", ["status", "--porcelain"], { encoding: "utf8" }).trim()
  if (pending) {
    console.warn("Aviso: la plantilla tiene cambios sin guardar en git; no van en el proyecto.")
  }

  const { version } = JSON.parse(readFileSync("package.json", "utf8")) as { version: string }
  const fecha = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" })
  const puerto = await freePort(names.slug)
  const info = { ...names, version, fecha, puerto }
  const readmeTemplate = readFileSync("scripts/templates/proyecto/README.md", "utf8")

  // 1. Una copia de lo guardado en git: ni node_modules, ni .env, ni nada sin guardar.
  mkdirSync(projectDir, { recursive: true })
  const archive = execFileSync("git", ["archive", "--format=tar", "HEAD"], {
    maxBuffer: 512 * 1024 * 1024,
  })
  execFileSync("tar", ["-x", "-C", projectDir], { input: archive })
  for (const file of TEMPLATE_ONLY) {
    rmSync(path.join(projectDir, file), { recursive: true, force: true })
  }

  // 2. Los nombres técnicos de la plantilla, cambiados por los del proyecto.
  const leftovers: string[] = []
  for (const file of listFiles(projectDir)) {
    const fullPath = path.join(projectDir, file)
    const buffer = readFileSync(fullPath)
    if (buffer.includes(0)) continue // binario
    const content = buffer.toString("utf8")
    const renamed = renameIdentifiers(file, content, names)
    if (renamed !== content) writeFileSync(fullPath, renamed)
    leftovers.push(...leftoverIdentifiers(renamed).map((hit) => `${file}: ${hit}`))
  }

  // 3. Lo que es de cada proyecto: memoria, bitácora, README, versión y .env.
  const inProject = (file: string) => path.join(projectDir, file)
  writeFileSync(
    inProject("MEMORY.md"),
    projectMemory(readFileSync(inProject("MEMORY.md"), "utf8"), info),
  )
  writeFileSync(
    inProject("CLAUDE.md"),
    projectClaudeMd(readFileSync(inProject("CLAUDE.md"), "utf8"), info),
  )
  rmSync(inProject("docs/bitacora"), { recursive: true, force: true })
  const logbook = projectLogbook(info)
  mkdirSync(path.dirname(inProject(logbook.path)), { recursive: true })
  writeFileSync(inProject(logbook.path), logbook.content)
  writeFileSync(inProject("README.md"), renderProjectReadme(readmeTemplate, info))
  writeFileSync(
    inProject("package.json"),
    projectPackageJson(readFileSync(inProject("package.json"), "utf8"), names),
  )
  const secret = randomBytes(32).toString("base64")
  writeFileSync(
    inProject(".env"),
    projectEnv(readFileSync(inProject(".env.example"), "utf8"), secret, puerto),
  )

  // 4. Su propio historial de git, empezando por esta copia.
  const git = (...args: string[]) => execFileSync("git", args, { cwd: projectDir, stdio: "pipe" })
  git("init", "-b", "main")
  git("add", "-A")
  let committed = true
  try {
    git("commit", "-m", `chore: proyecto creado desde la plantilla v${version}`)
  } catch {
    committed = false
  }

  console.log(`
Proyecto «${names.nombre}» creado en ${target}.
  Nombre técnico: ${names.slug} (base de datos: ${names.db})
  PostgreSQL de desarrollo en el puerto ${puerto} (.env, con un secreto propio)
  ${committed ? "Git: rama main con el primer commit" : "Git: iniciado, pero sin commit (¿falta user.name o user.email en git?)"}

Siguientes pasos:
  cd ${target}
  pnpm install
  pnpm db:up && pnpm db:migrate && pnpm db:seed
  pnpm dev

Después, describe el proyecto en CLAUDE.md («El proyecto») y en README.md.`)

  if (leftovers.length > 0) {
    console.warn(
      `\nAviso: quedan nombres técnicos de la plantilla sin cambiar (falta una regla en scripts/lib/nuevo-proyecto.ts):\n${leftovers.map((hit) => `  ${hit}`).join("\n")}`,
    )
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
