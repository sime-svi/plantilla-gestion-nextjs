// Rutas accesibles sin sesión. La lista es de públicas y no de protegidas a propósito: una ruta
// nueva nace protegida aunque nadie se acuerde de añadirla aquí.
const PUBLIC_PAGES = ["/login"]

// /api/auth son las rutas de Better Auth (entrar, salir) y /api/health, el sondeo de estado.
const PUBLIC_API_PREFIXES = ["/api/auth", "/api/health"]

export function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PAGES.includes(pathname)) return true
  return PUBLIC_API_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
}
