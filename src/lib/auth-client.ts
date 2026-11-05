import { adminClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

// Cliente de Better Auth para el navegador: entrar y salir pasan por sus rutas (/api/auth), que
// aplican el límite de intentos. El servidor trabaja con src/server/auth.
export const authClient = createAuthClient({
  plugins: [adminClient()],
})
