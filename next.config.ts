import type { NextConfig } from "next"

// Cabeceras de seguridad para todas las respuestas. La política de contenido (CSP) se decide en
// cada proyecto, cuando se conocen los orígenes externos que necesita.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
]

const nextConfig: NextConfig = {
  // Salida autocontenida (.next/standalone): el servidor y solo las dependencias que usa. Es lo que
  // lleva la imagen de Docker (ADR-010).
  output: "standalone",
  // Cache Components y Partial Prefetching (ADR-009): Next 17 los activará siempre.
  cacheComponents: true,
  partialPrefetching: true,
  // Un enlace a una ruta que no existe es un error de compilación, no un 404 en producción.
  typedRoutes: true,
  // No anunciar en cada respuesta con qué está hecho el servidor.
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }]
  },
}

export default nextConfig
