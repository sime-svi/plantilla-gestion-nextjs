// La dirección de vuelta tras el login llega en la URL (?callbackUrl=...), así que la controla
// cualquiera. Solo se aceptan rutas internas: sin esto, un enlace preparado podría mandar a un
// usuario recién identificado a una web de terceros que imite a la aplicación (open redirect).
const INTERNAL_ORIGIN = "http://interno.invalid"

export function safeRedirectPath(value: string | null | undefined, fallback = "/"): string {
  if (!value?.startsWith("/")) return fallback

  try {
    // El navegador interpreta "//otra-web.com" y "/\otra-web.com" como direcciones externas;
    // resolver la ruta contra un origen ficticio detecta cualquier variante.
    const url = new URL(value, INTERNAL_ORIGIN)
    if (url.origin !== INTERNAL_ORIGIN) return fallback
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return fallback
  }
}
