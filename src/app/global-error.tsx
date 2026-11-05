"use client"

import "./globals.css"
import { buttonVariants } from "@/components/ui/button"

type GlobalErrorProps = {
  error: unknown
  retry: () => void
}

// Último recurso, cuando falla el propio layout raíz: sustituye al documento entero, así que no
// tiene el tema, las fuentes ni los proveedores de la aplicación.
export default function GlobalError({ retry }: GlobalErrorProps) {
  return (
    <html lang="es">
      <body className="flex min-h-svh items-center justify-center bg-background p-6 font-[system-ui,sans-serif] text-foreground antialiased">
        <title>Error</title>
        <main className="grid max-w-md gap-3 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">La aplicación ha fallado</h1>
          <p className="text-muted-foreground">
            Vuelve a intentarlo dentro de un momento. Si sigue fallando, avisa a soporte.
          </p>
          <div>
            <button type="button" onClick={() => retry()} className={buttonVariants()}>
              Reintentar
            </button>
          </div>
        </main>
      </body>
    </html>
  )
}
