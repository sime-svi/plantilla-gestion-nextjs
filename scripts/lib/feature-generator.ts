// Lógica del generador de módulos (`pnpm gen:feature`), sin tocar el disco salvo para leer las
// plantillas: así se puede probar entera. La escritura está en scripts/gen-feature.ts.
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

export const TEMPLATES_DIR = fileURLToPath(new URL("../templates/feature", import.meta.url))
export const NAV_MARKER = "// gen:feature: entradas nuevas encima de esta línea."
const NAV_ICON = "FolderIcon"

/** Nombres de un módulo: identificadores sin tildes para el código y textos con tildes para la interfaz. */
export type FeatureNames = {
  /** kebab-case: carpeta, ruta y URL ("lineas-de-pedido"). */
  plural: string
  /** kebab-case: nombres de archivo ("linea-de-pedido"). */
  singular: string
  /** PascalCase: funciones y componentes (listLineasDePedido). */
  Plural: string
  /** PascalCase: modelo, tipos y componentes (LineaDePedido). */
  Singular: string
  /** camelCase: el cliente de Prisma (prisma.lineaDePedido). */
  singularCamel: string
  /** snake_case: la tabla ("lineas_de_pedido"). */
  table: string
  /** Textos de la interfaz, con tildes ("líneas de pedido", "Líneas de pedido"...). */
  etiqueta: string
  Etiqueta: string
  etiquetaSingular: string
  EtiquetaSingular: string
  /** Concordancia de género: nuevo/nueva, el/la, ningún/ninguna, ese/esa. */
  o: string
  el: string
  Ningun: string
  Ese: string
}

function toWords(text: string): string[] {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .split(/[\s_-]+/)
    .filter(Boolean)
}

const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase("es") + text.slice(1)

const toLabel = (text: string) =>
  text
    .trim()
    .replace(/[\s_-]+/g, " ")
    .toLocaleLowerCase("es")

/** Los nombres a partir del plural y el singular tal como se dicen ("líneas de pedido"). */
export function featureNames(
  pluralText: string,
  singularText: string,
  femenino = false,
): FeatureNames {
  const pluralWords = toWords(pluralText)
  const singularWords = toWords(singularText)
  if (pluralWords.length === 0 || singularWords.length === 0) {
    throw new Error("Hacen falta el nombre en plural y en singular")
  }
  for (const word of [...pluralWords, ...singularWords]) {
    if (!/^[a-z][a-z0-9]*$/.test(word)) {
      throw new Error(`"${word}" no vale: solo letras y números, y empezando por una letra`)
    }
  }

  const Singular = singularWords.map(capitalize).join("")
  const etiqueta = toLabel(pluralText)
  const etiquetaSingular = toLabel(singularText)
  return {
    plural: pluralWords.join("-"),
    singular: singularWords.join("-"),
    Plural: pluralWords.map(capitalize).join(""),
    Singular,
    singularCamel: Singular.charAt(0).toLowerCase() + Singular.slice(1),
    table: pluralWords.join("_"),
    etiqueta,
    Etiqueta: capitalize(etiqueta),
    etiquetaSingular,
    EtiquetaSingular: capitalize(etiquetaSingular),
    o: femenino ? "a" : "o",
    el: femenino ? "la" : "el",
    Ningun: femenino ? "Ninguna" : "Ningún",
    Ese: femenino ? "Esa" : "Ese",
  }
}

/** Sustituye los marcadores {{nombre}} de una plantilla. Un marcador desconocido es un error. */
export function renderTemplate(template: string, names: FeatureNames): string {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key: string) => {
    if (!Object.hasOwn(names, key))
      throw new Error(`Marcador desconocido en una plantilla: ${match}`)
    return names[key as keyof FeatureNames]
  })
}

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? listFiles(full) : [full]
  })
}

export type GeneratedFile = {
  /** Ruta relativa a la raíz del proyecto. */
  path: string
  content: string
}

/** Los archivos del módulo: los de templates/feature/files, con nombres y contenido sustituidos. */
export function renderFeatureFiles(names: FeatureNames): GeneratedFile[] {
  const filesDir = path.join(TEMPLATES_DIR, "files")
  return listFiles(filesDir).map((file) => ({
    path: path
      .relative(filesDir, file)
      .replaceAll("__plural__", names.plural)
      .replaceAll("__singular__", names.singular)
      .replace(/\.tpl$/, ""),
    content: renderTemplate(readFileSync(file, "utf8"), names),
  }))
}

/** El esquema de Prisma con el modelo del módulo añadido al final. */
export function appendModel(schema: string, names: FeatureNames): string {
  if (new RegExp(`^model ${names.Singular} \\{`, "m").test(schema)) {
    throw new Error(`Ya hay un modelo ${names.Singular} en prisma/schema.prisma`)
  }
  const model = renderTemplate(
    readFileSync(path.join(TEMPLATES_DIR, "model.prisma.tpl"), "utf8"),
    names,
  )
  return `${schema.trimEnd()}\n${model}`
}

/** El menú lateral con la entrada del módulo encima de la marca, y su icono importado. */
export function insertNavEntry(source: string, names: FeatureNames): string {
  const lines = source.split("\n")
  const markerIndex = lines.findIndex((line) => line.trim() === NAV_MARKER)
  const marker = lines[markerIndex]
  if (marker === undefined) {
    throw new Error(`No está la marca "${NAV_MARKER}" en src/config/navigation.ts`)
  }
  const indent = marker.slice(0, marker.indexOf("//"))
  lines.splice(
    markerIndex,
    0,
    `${indent}{ title: "${names.Etiqueta}", href: "/${names.plural}", icon: ${NAV_ICON} },`,
  )
  const withEntry = lines.join("\n")

  const lucideImport = /import \{([^}]*)\} from "lucide-react"/
  const match = withEntry.match(lucideImport)
  if (!match?.[1])
    throw new Error('No está el import de "lucide-react" en src/config/navigation.ts')
  const specifiers = match[1]
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
  if (specifiers.includes(NAV_ICON)) return withEntry
  const sorted = [...specifiers, NAV_ICON].sort((a, b) =>
    a.replace(/^type /, "").localeCompare(b.replace(/^type /, "")),
  )
  return withEntry.replace(lucideImport, `import { ${sorted.join(", ")} } from "lucide-react"`)
}
