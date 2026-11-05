import { useSyncExternalStore } from "react"

// Adaptado del que genera shadcn/ui, que guardaba el valor con setState dentro de un efecto: un
// render de más que las reglas de React marcan como error. useSyncExternalStore es la forma de
// React de leer un valor que vive fuera de él, aquí el ancho de la ventana. Si se vuelve a añadir
// el componente sidebar con shadcn, no hay que sobrescribir este archivo.
const MOBILE_BREAKPOINT = 768
const MOBILE_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

function subscribe(onChange: () => void): () => void {
  const mediaQuery = window.matchMedia(MOBILE_QUERY)
  mediaQuery.addEventListener("change", onChange)
  return () => mediaQuery.removeEventListener("change", onChange)
}

export function useIsMobile(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MOBILE_QUERY).matches,
    // En el servidor no hay ventana: se pinta la versión de escritorio.
    () => false,
  )
}
