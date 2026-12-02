// Lógica de `pnpm nuevo-proyecto`, sin tocar el disco: así se puede probar entera. La copia, los
// archivos y git están en scripts/nuevo-proyecto.ts.
//
// "plantilla" es a la vez el nombre técnico del proyecto (plantilla-app, admin@plantilla.local) y
// una palabra corriente de la documentación ("las plantillas del generador", "nace de la
// plantilla"). Por eso no se sustituye a ciegas: solo las formas que son nombres técnicos.

export type ProjectNames = {
  /** kebab-case: paquete, contenedores, stack y correos de prueba ("mi-app"). */
  slug: string
  /** snake_case: usuario y base de datos de PostgreSQL ("mi_app"). */
  db: string
  /** Nombre en pantalla ("Mi App"). */
  nombre: string
}

export function projectNames(folderName: string, displayName?: string): ProjectNames {
  const slug = folderName.trim()
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(
      `"${slug}" no vale como nombre de carpeta: en minúsculas, sin tildes y con guiones (mi-app)`,
    )
  }
  const fallback = slug.replaceAll("-", " ")
  return {
    slug,
    db: slug.replaceAll("-", "_"),
    nombre: displayName?.trim() || fallback.charAt(0).toUpperCase() + fallback.slice(1),
  }
}

// Archivos donde "plantilla" suelta es el usuario o la base de datos de PostgreSQL.
const DATABASE_FILES = new Set([
  ".env.example",
  "docker-compose.yml",
  "docker-compose.portainer.yml",
  "docs/despliegue.md",
])

/** El contenido de un archivo con los nombres técnicos de la plantilla cambiados por los del proyecto. */
export function renameIdentifiers(path: string, content: string, names: ProjectNames): string {
  let result = content
  if (path === "docs/despliegue.md") {
    // La carpeta del servidor y el nombre del stack llevan el nombre corto.
    result = result
      .replaceAll("/opt/plantilla", `/opt/${names.slug}`)
      .replaceAll("nombre `plantilla`", `nombre \`${names.slug}\``)
  }
  result = result
    .replace(/\bplantilla-/g, `${names.slug}-`)
    .replace(/\bplantilla_/g, `${names.slug}_`)
    .replace(/@plantilla\.local\b/g, `@${names.slug}.local`)
    .replace(/"Plantilla </g, `"${names.nombre} <`)
    .replace(/\b(appName|name): "Plantilla"/g, `$1: "${names.nombre}"`)
    .replace(
      /description: "Plantilla base para aplicaciones web internas"/g,
      `description: "${names.nombre}"`,
    )
  // Las rutas de Traefik llevan el nombre corto, como los contenedores.
  result = result.replace(/(\.(?:routers|services))\.plantilla\./g, `$1.${names.slug}.`)
  if (DATABASE_FILES.has(path)) result = result.replace(/\bplantilla\b/g, names.db)
  return result
}

/** Nombres técnicos de la plantilla que quedan en un texto: si hay alguno, falta una regla. */
export function leftoverIdentifiers(content: string): string[] {
  return content.match(/\bplantilla[-_][\w.-]*|@plantilla\.local|"Plantilla"/g) ?? []
}

type ProjectInfo = ProjectNames & {
  /** Versión de la plantilla de la que nace. */
  version: string
  /** Fecha de creación, AAAA-MM-DD. */
  fecha: string
  /** Puerto de su PostgreSQL de desarrollo. */
  puerto: number
}

function replaceSection(markdown: string, heading: string, body: string): string {
  const start = markdown.indexOf(`\n## ${heading}\n`)
  if (start === -1) throw new Error(`No está la sección "## ${heading}"`)
  const next = markdown.indexOf("\n## ", start + 1)
  const end = next === -1 ? markdown.length : next
  return `${markdown.slice(0, start)}\n## ${body.trimEnd()}\n${next === -1 ? "" : "\n"}${markdown.slice(end + 1)}`
}

/** MEMORY.md de un proyecto recién creado: estado y fases nuevos; decisiones y avisos, los de la plantilla. */
export function projectMemory(memory: string, info: ProjectInfo): string {
  let result = replaceSection(
    memory,
    "Estado actual",
    `Estado actual

- Proyecto: ${info.nombre}, creado el ${info.fecha} desde la plantilla v${info.version} (\`pnpm nuevo-proyecto\`).
- Trae de serie: entrar y salir, roles administrador y usuario, gestión de usuarios (\`/usuarios\`), Mi cuenta (\`/cuenta\`), menú lateral y tema claro/oscuro.
- Manual en Notion: por crear (\`docs/manual-notion.md\`).
- Siguiente: describir el proyecto en \`CLAUDE.md\` y \`README.md\`, crear su manual en Notion y planificar la fase 1 (\`docs/fases/plantilla.md\`).`,
  )
  const fasesHeading = result.match(/\n## (Fases[^\n]*)\n/)?.[1]
  if (!fasesHeading) throw new Error('No está la sección "## Fases"')
  result = replaceSection(
    result,
    fasesHeading,
    `Fases

Cada fase tiene su plan en \`docs/fases/\`, su rama y su versión (ADR-007). Todavía no hay ninguna.`,
  )
  return result.replace(
    /^- En esta máquina, .*$/m,
    `- En esta máquina, la base de datos se publica en el puerto ${info.puerto} (\`.env\`).`,
  )
}

/** CLAUDE.md de un proyecto recién creado: el apartado "El proyecto", por describir. */
export function projectClaudeMd(claudeMd: string, info: ProjectInfo): string {
  return replaceSection(
    claudeMd,
    "El proyecto",
    `El proyecto

${info.nombre}. Pendiente de describir: para quién es, qué resuelve y quién lo usa.

Nace de la plantilla v${info.version}: Next.js 16 con App Router, React 19, TypeScript estricto, Tailwind CSS 4, shadcn/ui, Prisma 7 sobre PostgreSQL y Better Auth. Arquitectura de monolito modular con vertical slices.`,
  )
}

/** La bitácora con la que empieza un proyecto: la del mes en curso, con su primera entrada. */
export function projectLogbook(info: ProjectInfo): { path: string; content: string } {
  const [year, month] = info.fecha.split("-")
  const monthName = new Date(`${info.fecha}T12:00:00Z`).toLocaleString("es-ES", {
    month: "long",
    timeZone: "UTC",
  })
  return {
    path: `docs/bitacora/${year}-${month}.md`,
    content: `# Bitácora de ${monthName} de ${year}

Registro de las sesiones de trabajo. Cada entrada lleva la fecha, qué se hizo y qué queda. Lo vigente está en \`MEMORY.md\`; aquí queda el historial.

## ${info.fecha}

- Proyecto creado desde la plantilla v${info.version} con \`pnpm nuevo-proyecto\`.
- Queda: describir el proyecto, crear su manual en Notion y planificar la fase 1.
`,
  }
}

/** Sustituye los marcadores {{nombre}}, {{slug}}, {{puerto}} y {{version}} del README del proyecto. */
export function renderProjectReadme(template: string, info: ProjectInfo): string {
  return template
    .replaceAll("{{nombre}}", info.nombre)
    .replaceAll("{{slug}}", info.slug)
    .replaceAll("{{puerto}}", String(info.puerto))
    .replaceAll("{{version}}", info.version)
}

/** package.json del proyecto: su nombre, versión 0.1.0 y sin el comando de crear proyectos. */
export function projectPackageJson(packageJson: string, names: ProjectNames): string {
  const pkg = JSON.parse(packageJson) as {
    name: string
    version: string
    scripts: Record<string, string>
  }
  pkg.name = names.slug
  pkg.version = "0.1.0"
  delete pkg.scripts["nuevo-proyecto"]
  return `${JSON.stringify(pkg, null, 2)}\n`
}

/** .env de desarrollo a partir de .env.example: un secreto propio y el puerto de su PostgreSQL. */
export function projectEnv(envExample: string, secret: string, puerto: number): string {
  return envExample
    .replace(/^BETTER_AUTH_SECRET=.*$/m, `BETTER_AUTH_SECRET=${secret}`)
    .replace(/^POSTGRES_PORT=.*$/m, `POSTGRES_PORT=${puerto}`)
    .replace(/@localhost:\d+\//, `@localhost:${puerto}/`)
}
