"use client"

import { TriangleAlertIcon } from "lucide-react"
import { useEffect } from "react"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"

type ErrorPageProps = {
  error: unknown
  retry: () => void
}

// Un error del servidor llega sin detalles, para no filtrar nada, y con un código (digest) que
// permite encontrarlo en el log del servidor. Es lo que la persona puede pasar a soporte.
function errorDigest(error: unknown): string | undefined {
  if (error instanceof Error && "digest" in error && typeof error.digest === "string") {
    return error.digest
  }
  return undefined
}

export default function AppError({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const digest = errorDigest(error)

  return (
    <EmptyState
      icon={TriangleAlertIcon}
      title="Algo ha fallado"
      description={
        <>
          No se ha podido cargar esta pantalla. Vuelve a intentarlo; si sigue fallando, avisa a
          soporte
          {digest ? (
            <>
              {" "}
              con este código: <code className="font-mono">{digest}</code>
            </>
          ) : null}
          .
        </>
      }
      action={<Button onClick={() => retry()}>Reintentar</Button>}
    />
  )
}
