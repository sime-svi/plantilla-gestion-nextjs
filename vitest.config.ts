import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      "@": fromRoot("./src"),
      "@tests": fromRoot("./tests"),
      // "server-only" lanza un error fuera de Next; en los tests se sustituye por un módulo vacío
      // para poder probar el código de servidor.
      "server-only": fromRoot("./tests/stubs/server-only.ts"),
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.ts"],
          exclude: ["src/**/*.int.test.{ts,tsx}"],
        },
      },
      {
        // Contra un PostgreSQL de verdad (ADR-005): necesitan la base de datos levantada.
        extends: true,
        test: {
          name: "integration",
          environment: "node",
          include: ["src/**/*.int.test.{ts,tsx}"],
          globalSetup: ["tests/integration/global-setup.ts"],
          setupFiles: ["tests/integration/env.ts", "tests/integration/setup.ts"],
          // Comparten la base de datos de pruebas: un archivo cada vez.
          fileParallelism: false,
        },
      },
    ],
  },
})
