import { defineConfig, devices } from "@playwright/test"
import { config } from "dotenv"
import { testDatabaseUrl } from "./tests/database"

// Pruebas de extremo a extremo (pnpm test:e2e): un navegador de verdad contra la aplicación,
// arrancada con su propia base de datos (<nombre>_e2e), que tests/e2e/global-setup.ts vacía y
// llena con los usuarios de prueba antes de cada ejecución.
//
// Se arranca con `next dev` y no con el build de producción porque en producción Better Auth
// limita los intentos de entrada (3 cada 10 segundos) y las pruebas entran varias veces seguidas.
// El build ya lo comprueba `pnpm build`.
config({ quiet: true })

const PORT = 3200
const baseURL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  // Comparten la base de datos: una prueba detrás de otra.
  fullyParallel: false,
  workers: 1,
  // El servidor de desarrollo compila cada página la primera vez que se visita: más margen.
  expect: { timeout: 15_000 },
  reporter: "list",
  use: {
    baseURL,
    locale: "es-ES",
    timezoneId: "Europe/Madrid",
    // Si una prueba falla, queda una grabación paso a paso: pnpm exec playwright show-trace <archivo>.
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `pnpm exec next dev --port ${PORT}`,
    url: `${baseURL}/login`,
    // Nunca se aprovecha un servidor que ya esté en el puerto: podría usar otra base de datos.
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      DATABASE_URL: testDatabaseUrl(process.env.DATABASE_URL, "_e2e"),
      BETTER_AUTH_URL: baseURL,
    },
  },
})
