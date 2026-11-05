// Reglas de Next y de TypeScript, más las fronteras de la arquitectura (docs/arquitectura.md,
// "Reglas de dependencia"). En las fronteras, lo que no está permitido está prohibido.
import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"
import prettier from "eslint-config-prettier/flat"
import boundaries from "eslint-plugin-boundaries"

// Cada carpeta de src/ es un tipo de elemento. Las capas de un módulo capturan su nombre
// (`feature`) para distinguir el módulo propio de los demás.
const elements = [
  { type: "app", pattern: "src/app", partialMatch: false },
  {
    type: "feature-domain",
    pattern: "src/features/*/domain",
    capture: ["feature"],
    partialMatch: false,
  },
  {
    type: "feature-server",
    pattern: "src/features/*/server",
    capture: ["feature"],
    partialMatch: false,
  },
  {
    type: "feature-components",
    pattern: "src/features/*/components",
    capture: ["feature"],
    partialMatch: false,
  },
  { type: "components", pattern: "src/components", partialMatch: false },
  // Antes que `server` y en exclusiva: el acceso a la base de datos es un elemento aparte
  // para que solo el código de servidor pueda llegar a Prisma.
  { type: "server-db", pattern: "src/server/db", partialMatch: false, exclusive: true },
  { type: "server", pattern: "src/server", partialMatch: false },
  { type: "generated", pattern: "src/generated", partialMatch: false },
  { type: "lib", pattern: "src/lib", partialMatch: false },
  { type: "hooks", pattern: "src/hooks", partialMatch: false },
  { type: "config", pattern: "src/config", partialMatch: false },
]

// Categorías de archivo, independientes de la carpeta. proxy.ts es un archivo suelto que Next
// exige en la raíz de src/; los tests pueden estar en cualquier capa, también en el dominio.
const files = [
  { pattern: "src/proxy.ts", category: "proxy" },
  { pattern: "src/**/*.test.{ts,tsx}", category: "test" },
]

const to = (...types) => ({ to: { element: { types } } })

const policies = [
  // Paquetes externos y módulos de Node: todos los elementos salvo el dominio, que es puro.
  {
    from: { element: { types: elements.map((e) => e.type).filter((t) => t !== "feature-domain") } },
    allow: { to: { module: { origin: ["external", "core"] } } },
  },
  { from: { element: { type: "feature-domain" } }, allow: { to: { module: { source: "zod" } } } },
  // Los tests usan Vitest y sus utilidades aunque prueben el dominio.
  {
    from: { file: { categories: "test" } },
    allow: { to: { module: { origin: ["external", "core"] } } },
  },
  // Prisma y el driver de PostgreSQL, solo desde el código de servidor.
  {
    from: {
      element: {
        types: ["app", "feature-components", "components", "lib", "hooks", "config"],
      },
    },
    disallow: { to: { module: { source: ["@prisma/*", "pg"] } } },
    message:
      "Prisma y el driver de PostgreSQL solo se usan desde features/*/server/ y src/server/ (docs/arquitectura.md, regla 3).",
  },

  // Dependencias entre elementos propios, siempre hacia abajo.
  {
    from: { element: { type: "app" } },
    allow: to(
      "feature-domain",
      "feature-server",
      "feature-components",
      "components",
      "server",
      "lib",
      "hooks",
      "config",
    ),
  },
  { from: { element: { type: "feature-domain" } }, allow: to("feature-domain", "lib") },
  {
    from: { element: { type: "feature-server" } },
    allow: to("feature-domain", "feature-server", "server", "server-db", "generated", "lib"),
  },
  {
    from: { element: { type: "feature-components" } },
    allow: to("feature-domain", "feature-components", "components", "lib", "hooks", "config"),
  },
  // Los componentes llaman a las Server Actions y queries de su propio módulo, nunca a las de otro.
  {
    from: { element: { type: "feature-components" } },
    allow: {
      to: {
        element: {
          type: "feature-server",
          captured: { feature: "{{ from.element.captured.feature }}" },
        },
      },
    },
  },
  { from: { element: { type: "components" } }, allow: to("components", "lib", "hooks", "config") },
  { from: { element: { type: "server" } }, allow: to("server", "server-db", "generated", "lib") },
  { from: { element: { type: "server-db" } }, allow: to("server", "generated", "lib") },
  { from: { element: { type: "lib" } }, allow: to("lib") },
  { from: { element: { type: "hooks" } }, allow: to("hooks", "lib") },
  { from: { element: { type: "config" } }, allow: to("lib") },
  {
    from: { file: { categories: "proxy" } },
    allow: { to: { module: { origin: ["external", "core"] } } },
  },
  { from: { file: { categories: "proxy" } }, allow: to("server", "lib", "config") },
]

// Regla propia: todo archivo de una carpeta server/ empieza por import "server-only" o por la
// directiva "use server". Sin esa línea, un componente de cliente podría importarlo y meter
// código de servidor en el navegador sin que el build avisara.
const serverOnlyRule = {
  meta: {
    type: "problem",
    docs: { description: 'Exige import "server-only" o "use server" en las carpetas server/' },
    messages: {
      missing:
        'Este archivo es de servidor: tiene que empezar por import "server-only" o, si son Server Actions, por "use server". Ver docs/arquitectura.md, regla 5.',
    },
    schema: [],
  },
  create(context) {
    return {
      Program(program) {
        const hasUseServer = program.body.some(
          (node) => node.type === "ExpressionStatement" && node.directive === "use server",
        )
        const hasServerOnly = program.body.some(
          (node) => node.type === "ImportDeclaration" && node.source.value === "server-only",
        )
        if (!hasUseServer && !hasServerOnly) context.report({ node: program, messageId: "missing" })
      },
    }
  },
}

const barrelMessage =
  "Sin archivos barril: importa directamente del archivo que lo define (docs/arquitectura.md, regla 6)."

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "next-env.d.ts",
    "src/generated/**",
  ]),
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { boundaries, local: { rules: { "server-only": serverOnlyRule } } },
    settings: {
      "boundaries/elements": elements,
      "boundaries/files": files,
    },
    rules: {
      ...boundaries.configs.strict.rules,
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          checkAllOrigins: true,
          message:
            "Importación no permitida por la arquitectura: {{ from.element.types.[0] }}{{ from.file.categories.[0] }} no puede depender de {{ to.element.types.[0] }}{{ to.module.source }}. Reglas en docs/arquitectura.md.",
          policies,
        },
      ],
      "import/no-cycle": ["error", { ignoreExternal: true }],
      "no-restricted-syntax": [
        "error",
        { selector: "ExportAllDeclaration", message: barrelMessage },
        { selector: "ExportNamedDeclaration[source]", message: barrelMessage },
      ],
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
    },
  },
  {
    files: ["src/server/**/*.{ts,tsx}", "src/features/*/server/**/*.{ts,tsx}"],
    ignores: ["**/*.test.{ts,tsx}"],
    rules: { "local/server-only": "error" },
  },
  {
    // Los tests usan las utilidades de tests/ (fábricas de datos, base de datos de pruebas), que
    // quedan fuera de las capas de la aplicación.
    files: ["src/**/*.test.{ts,tsx}"],
    rules: { "boundaries/no-unknown-dependencies": "off" },
  },
  prettier,
])
