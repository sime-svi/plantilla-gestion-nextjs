import { toNextJsHandler } from "better-auth/next-js"
import { auth } from "@/server/auth/auth"

// Rutas de Better Auth: entrar, salir, sesión y administración de usuarios.
export const { GET, POST } = toNextJsHandler(auth)
