// Datos de prueba para desarrollo: un administrador y un usuario normal, los dos con la misma
// contraseña. Nunca en producción. Se puede repetir: los usuarios que ya existen se reactivan.
//   pnpm db:seed
import "dotenv/config"
import type { Role } from "@/lib/current-user"
import { prisma } from "@/server/db/prisma"
import { ensureUser } from "../scripts/lib/users"

const DEV_PASSWORD = "plantilla-dev"

const devUsers: { email: string; name: string; role: Role }[] = [
  { email: "admin@plantilla.local", name: "Admin de pruebas", role: "admin" },
  { email: "usuario@plantilla.local", name: "Usuario de pruebas", role: "user" },
]

async function main(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    console.error("Los datos de prueba no se cargan en producción.")
    process.exitCode = 1
    return
  }

  for (const user of devUsers) {
    const result = await ensureUser({ ...user, password: DEV_PASSWORD })
    console.log(`${result === "created" ? "Creado" : "Ya existía"}: ${user.email} (${user.role})`)
  }
  console.log(`Contraseña de los usuarios de prueba: ${DEV_PASSWORD}`)
}

try {
  await main()
} finally {
  await prisma.$disconnect()
}
