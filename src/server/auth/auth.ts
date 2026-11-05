import "server-only"
import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { nextCookies } from "better-auth/next-js"
import { admin } from "better-auth/plugins"
import { prisma } from "@/server/db/prisma"
import { env } from "@/server/env"

// Configuración de Better Auth (ADR-003). Las sesiones viven en la base de datos: desactivar a un
// usuario o cambiarle el rol vale en su siguiente petición.
export const auth = betterAuth({
  appName: "Plantilla",
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  advanced: {
    // Los identificadores los genera Prisma, en UUID v7 (ADR-008).
    database: { generateId: false },
  },
  emailAndPassword: {
    enabled: true,
    // Sin registro público: a los usuarios los da de alta un administrador.
    disableSignUp: true,
  },
  plugins: [
    admin({
      defaultRole: "user",
      adminRoles: ["admin"],
      bannedUserMessage: "Tu usuario está desactivado. Habla con un administrador.",
    }),
    // Tiene que ser el último: permite que las Server Actions fijen la cookie de sesión.
    nextCookies(),
  ],
})
