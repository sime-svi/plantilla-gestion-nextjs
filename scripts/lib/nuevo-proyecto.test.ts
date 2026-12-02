import { describe, expect, it } from "vitest"
import {
  leftoverIdentifiers,
  projectClaudeMd,
  projectEnv,
  projectMemory,
  projectNames,
  projectPackageJson,
  renameIdentifiers,
} from "./nuevo-proyecto"

const names = projectNames("mi-app", "Mi App")
const info = { ...names, version: "1.0.0", fecha: "2026-11-05", puerto: 55512 }

describe("nombres del proyecto", () => {
  it("salen de la carpeta, con el nombre en pantalla aparte", () => {
    expect(names).toEqual({ slug: "mi-app", db: "mi_app", nombre: "Mi App" })
    expect(projectNames("facturas").nombre).toBe("Facturas")
  })

  it("la carpeta tiene que ir en minúsculas, sin tildes y con guiones", () => {
    expect(() => projectNames("Mi App")).toThrow("no vale")
    expect(() => projectNames("gestión")).toThrow("no vale")
    expect(() => projectNames("mi_app")).toThrow("no vale")
  })
})

describe("cambio de nombres técnicos", () => {
  it("contenedores, imágenes, redes y correos de prueba", () => {
    const compose = [
      "  plantilla-app:",
      "    image: plantilla-app:${VERSION_APP}",
      "      DATABASE_URL: postgresql://plantilla:${POSTGRES_PASSWORD}@plantilla-db:5432/plantilla",
      "      POSTGRES_USER: plantilla",
      "          find /copias -name 'plantilla-*.dump'",
      "    #   traefik.http.routers.plantilla.rule: x",
    ].join("\n")

    expect(renameIdentifiers("docker-compose.portainer.yml", compose, names)).toBe(
      [
        "  mi-app-app:",
        "    image: mi-app-app:${VERSION_APP}",
        "      DATABASE_URL: postgresql://mi_app:${POSTGRES_PASSWORD}@mi-app-db:5432/mi_app",
        "      POSTGRES_USER: mi_app",
        "          find /copias -name 'mi-app-*.dump'",
        "    #   traefik.http.routers.mi-app.rule: x",
      ].join("\n"),
    )
  })

  it("el nombre en pantalla, el remitente y los usuarios de prueba", () => {
    expect(renameIdentifiers("src/config/site.ts", '  name: "Plantilla",', names)).toBe(
      '  name: "Mi App",',
    )
    expect(
      renameIdentifiers(
        ".env.example",
        'EMAIL_FROM="Plantilla <no-responder@plantilla.local>"',
        names,
      ),
    ).toBe('EMAIL_FROM="Mi App <no-responder@mi-app.local>"')
    expect(renameIdentifiers("prisma/seed.ts", 'const DEV_PASSWORD = "plantilla-dev"', names)).toBe(
      'const DEV_PASSWORD = "mi-app-dev"',
    )
  })

  it("en la guía, la carpeta y el stack llevan el nombre corto, y la base de datos el suyo", () => {
    const guide =
      "en `/opt/plantilla/`, nombre `plantilla`, `-d plantilla`, red `plantilla_default`"

    expect(renameIdentifiers("docs/despliegue.md", guide, names)).toBe(
      "en `/opt/mi-app/`, nombre `mi-app`, `-d mi_app`, red `mi-app_default`",
    )
  })

  it("la palabra corriente de la documentación no se toca", () => {
    const prose =
      "Las plantillas del generador; nace de la plantilla; copia docs/fases/plantilla.md"

    expect(renameIdentifiers("docs/arquitectura.md", prose, names)).toBe(prose)
    expect(leftoverIdentifiers(prose)).toEqual([])
  })

  it("avisa de los nombres técnicos que queden sin cambiar", () => {
    expect(
      leftoverIdentifiers('const ADMIN = "admin@plantilla.local"; servicio plantilla-api'),
    ).toEqual(["@plantilla.local", "plantilla-api"])
  })
})

describe("archivos que se rehacen", () => {
  it("MEMORY.md: estado y fases nuevos; decisiones y avisos se conservan", () => {
    const memory = [
      "# MEMORY.md",
      "",
      "## Estado actual",
      "",
      "- Fase 8 cerrada.",
      "- Manual en Notion: https://app.notion.com/p/manual-de-la-plantilla",
      "",
      "## Fases de la plantilla",
      "",
      "1. Arquitectura.",
      "",
      "## Decisiones vigentes",
      "",
      "| 001 | Stack |",
      "",
      "## Avisos",
      "",
      "- En esta máquina, la base de datos de la plantilla se publica en el puerto 55433.",
      "- TypeScript fijado en 6.0.x.",
      "",
    ].join("\n")

    const result = projectMemory(memory, info)

    expect(result).toContain("- Proyecto: Mi App, creado el 2026-11-05 desde la plantilla v1.0.0")
    expect(result).toContain("- Manual en Notion: por crear (`docs/manual-notion.md`).")
    expect(result).not.toContain("manual-de-la-plantilla")
    expect(result).not.toContain("Fase 8 cerrada")
    expect(result).toContain("## Fases\n\nCada fase tiene su plan")
    expect(result).not.toContain("1. Arquitectura.")
    expect(result).toContain("## Decisiones vigentes\n\n| 001 | Stack |\n\n## Avisos")
    expect(result).toContain("- En esta máquina, la base de datos se publica en el puerto 55512")
    expect(result).toContain("- TypeScript fijado en 6.0.x.")
  })

  it("CLAUDE.md: el apartado del proyecto, por describir", () => {
    const claudeMd =
      "# CLAUDE.md\n\n## El proyecto\n\nPlantilla base...\n\n## Al empezar una tarea\n\n1. Lee.\n"

    const result = projectClaudeMd(claudeMd, info)

    expect(result).toContain("## El proyecto\n\nMi App. Pendiente de describir")
    expect(result).not.toContain("Plantilla base...")
    expect(result).toContain("\n\n## Al empezar una tarea\n\n1. Lee.\n")
  })

  it("package.json: su nombre, la versión 0.1.0 y sin el comando de crear proyectos", () => {
    const pkg = JSON.stringify({
      name: "plantilla",
      version: "1.0.0",
      scripts: { dev: "next dev", "nuevo-proyecto": "tsx scripts/nuevo-proyecto.ts" },
    })

    expect(JSON.parse(projectPackageJson(pkg, names))).toEqual({
      name: "mi-app",
      version: "0.1.0",
      scripts: { dev: "next dev" },
    })
  })

  it(".env: un secreto propio y el puerto de su PostgreSQL", () => {
    const example = [
      "POSTGRES_PORT=5432",
      "DATABASE_URL=postgresql://mi_app:mi_app@localhost:5432/mi_app",
      "BETTER_AUTH_SECRET=",
    ].join("\n")

    expect(projectEnv(example, "secreto", 55512)).toBe(
      [
        "POSTGRES_PORT=55512",
        "DATABASE_URL=postgresql://mi_app:mi_app@localhost:55512/mi_app",
        "BETTER_AUTH_SECRET=secreto",
      ].join("\n"),
    )
  })
})
