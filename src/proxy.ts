import { getSessionCookie } from "better-auth/cookies"
import { type NextRequest, NextResponse } from "next/server"
import { isPublicPath } from "@/lib/public-paths"

// Filtro rápido antes de cada petición (ADR-003): solo mira si hay cookie de sesión, no si es
// válida. La validación de verdad la hacen requireUser(), withAction y withApi contra la base de
// datos, así que el proxy nunca es la única barrera: solo evita pintar una página que iba a
// acabar en el login.
export function proxy(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl

  if (isPublicPath(pathname) || getSessionCookie(request)) return NextResponse.next()

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Tienes que iniciar sesión" } },
      { status: 401 },
    )
  }

  const loginUrl = new URL("/login", request.url)
  loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  // Todo menos los archivos internos de Next y las imágenes estáticas.
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:ico|png|jpg|jpeg|gif|svg|webp)$).*)"],
}
