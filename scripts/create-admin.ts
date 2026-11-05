// Crea el primer administrador o convierte en administrador a un usuario que ya existe.
// Lee ADMIN_EMAIL, ADMIN_PASSWORD y ADMIN_NAME del entorno o de .env:
//   pnpm admin:create
// Al ser un comando y no parte de la aplicación, valida sus propias variables.
import "dotenv/config"
import { z } from "zod"
import { prisma } from "@/server/db/prisma"
import { ensureUser } from "./lib/users"

const inputSchema = z.object({
  ADMIN_EMAIL: z
    .string({ error: "Falta ADMIN_EMAIL" })
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "ADMIN_EMAIL no es un correo válido" })),
  ADMIN_PASSWORD: z
    .string({ error: "Falta ADMIN_PASSWORD" })
    .min(8, { error: "ADMIN_PASSWORD tiene que tener al menos 8 caracteres" }),
  ADMIN_NAME: z.string().trim().min(1).default("Administrador"),
})

async function main(): Promise<void> {
  const parsed = inputSchema.safeParse(process.env)
  if (!parsed.success) {
    console.error(`No se puede crear el administrador:\n${z.prettifyError(parsed.error)}`)
    process.exitCode = 1
    return
  }

  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password, ADMIN_NAME: name } = parsed.data
  const result = await ensureUser({ email, password, name, role: "admin" })

  console.log(
    result === "created"
      ? `Administrador creado: ${email}`
      : `${email} ya existía: ahora es administrador y está activo. Su contraseña no se ha cambiado.`,
  )
}

try {
  await main()
} finally {
  await prisma.$disconnect()
}
