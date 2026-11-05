import { config } from "dotenv"
import { testDatabaseUrl } from "../database"

// Primer archivo de preparación de cada test de integración: fija las variables antes de que el
// código de la aplicación las lea (src/server/env.ts las valida al importarse).
config({ quiet: true })
process.env.DATABASE_URL = testDatabaseUrl(process.env.DATABASE_URL, "_test")
// En integración continua no hay .env: valores de prueba, que no sirven para nada fuera de aquí.
process.env.BETTER_AUTH_SECRET ??= "secreto-solo-para-los-tests-de-integracion"
process.env.BETTER_AUTH_URL ??= "http://localhost:3000"
