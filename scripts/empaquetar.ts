// Prepara el código para llevarlo al servidor (docs/despliegue.md): un .tar.gz con lo guardado en
// el último commit de git. Así nunca viajan node_modules (cientos de MB) ni .env (secretos), que
// git no guarda.
//   pnpm empaquetar  →  plantilla-0.8.0-ab12cd3.tar.gz, que al descomprimirse crea esa carpeta
// La etiqueta lleva la versión y el commit: cada imagen que se construya tiene la suya, y en
// Portainer se sabe siempre cuál es la nueva.
import { execFileSync } from "node:child_process"
import { readFileSync, statSync } from "node:fs"

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim()

const { name, version } = JSON.parse(readFileSync("package.json", "utf8")) as {
  name: string
  version: string
}
const tag = `${version}-${git("rev-parse", "--short", "HEAD")}`
const folder = `${name}-${tag}`
const file = `${folder}.tar.gz`

const pending = git("status", "--porcelain")
if (pending) {
  console.warn(
    "Aviso: hay cambios sin guardar en git. No van en el paquete, que lleva solo el último commit:",
  )
  console.warn(pending.replace(/^/gm, "  "))
}

git("archive", "--format=tar.gz", `--prefix=${folder}/`, "-o", file, "HEAD")
const megabytes = (statSync(file).size / 1024 / 1024).toFixed(1)

console.log(`
${file} (${megabytes} MB)

En el servidor, tras subirlo por SFTP:
  tar -xzf ${file}
  cd ${folder}
  docker build -t ${name}-app:${tag} .

Después, en Portainer: VERSION_APP=${tag} (docs/despliegue.md).`)
