import type { ReactNode } from "react"

/** Los datos de una ficha: la etiqueta a la izquierda y el valor a la derecha (debajo, en el móvil). */
export function DetailList({ children }: { children: ReactNode }) {
  return <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[10rem_1fr]">{children}</dl>
}

/** Un dato de la ficha. Si no tiene valor, se ve una raya. */
export function DetailItem({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">
        {children ?? <span className="text-muted-foreground">—</span>}
      </dd>
    </>
  )
}
