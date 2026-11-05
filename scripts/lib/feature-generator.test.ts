import ts from "typescript"
import { describe, expect, it } from "vitest"
import {
  appendModel,
  featureNames,
  insertNavEntry,
  NAV_MARKER,
  renderFeatureFiles,
  renderTemplate,
} from "./feature-generator"

describe("nombres de un módulo", () => {
  it("de cómo se dice a cada uso: carpeta, código, tabla y textos", () => {
    expect(featureNames("líneas de pedido", "línea de pedido", true)).toEqual({
      plural: "lineas-de-pedido",
      singular: "linea-de-pedido",
      Plural: "LineasDePedido",
      Singular: "LineaDePedido",
      singularCamel: "lineaDePedido",
      table: "lineas_de_pedido",
      etiqueta: "líneas de pedido",
      Etiqueta: "Líneas de pedido",
      etiquetaSingular: "línea de pedido",
      EtiquetaSingular: "Línea de pedido",
      o: "a",
      el: "la",
      Ningun: "Ninguna",
      Ese: "Esa",
    })
  })

  it("las tildes y la eñe salen del código, pero no de los textos", () => {
    const names = featureNames("Campañas", "campaña", true)
    expect(names.plural).toBe("campanas")
    expect(names.Singular).toBe("Campana")
    expect(names.Etiqueta).toBe("Campañas")
  })

  it("rechaza lo que no puede ser un identificador", () => {
    expect(() => featureNames("2clientes", "cliente")).toThrow("no vale")
    expect(() => featureNames("clientes!", "cliente")).toThrow("no vale")
    expect(() => featureNames(" ", "cliente")).toThrow("plural y en singular")
  })
})

describe("plantillas", () => {
  const cases = [
    featureNames("proveedores", "proveedor"),
    featureNames("líneas de pedido", "línea de pedido", true),
  ]

  it.each(cases)("$plural: todo sustituido y TypeScript sin errores de sintaxis", (names) => {
    const files = renderFeatureFiles(names)
    expect(files.length).toBeGreaterThan(0)
    for (const file of files) {
      expect(file.path).not.toMatch(/__\w+__|\.tpl$/)
      expect(file.content).not.toMatch(/\{\{\w+\}\}/)
      const { diagnostics = [] } = ts.transpileModule(file.content, {
        fileName: file.path,
        reportDiagnostics: true,
        compilerOptions: {
          jsx: ts.JsxEmit.Preserve,
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ESNext,
        },
      })
      const errors = diagnostics.map((item) =>
        ts.flattenDiagnosticMessageText(item.messageText, " "),
      )
      expect(errors, file.path).toEqual([])
    }
  })

  it("un marcador desconocido es un error, no un texto raro en la aplicación", () => {
    const [names] = cases
    expect(() => renderTemplate("{{noExiste}}", names!)).toThrow("Marcador desconocido")
  })
})

describe("menú y esquema", () => {
  const names = featureNames("proveedores", "proveedor")

  it("añade la entrada encima de la marca e importa su icono", () => {
    const source = [
      'import { HouseIcon, type LucideIcon } from "lucide-react"',
      "",
      '      { title: "Inicio", href: "/", icon: HouseIcon },',
      `      ${NAV_MARKER}`,
    ].join("\n")

    const result = insertNavEntry(source, names)

    expect(result).toContain(
      'import { FolderIcon, HouseIcon, type LucideIcon } from "lucide-react"',
    )
    expect(result).toContain(
      `      { title: "Proveedores", href: "/proveedores", icon: FolderIcon },\n      ${NAV_MARKER}`,
    )
  })

  it("añade el modelo y no lo repite si ya existe", () => {
    const schema = appendModel("model User {\n  id String @id\n}\n", names)

    expect(schema).toContain("model Proveedor {")
    expect(schema).toContain('@@map("proveedores")')
    expect(() => appendModel(schema, names)).toThrow("Ya hay un modelo Proveedor")
  })
})
