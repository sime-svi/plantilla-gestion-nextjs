import { FileQuestionIcon } from "lucide-react"
import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import { buttonVariants } from "@/components/ui/button"

// Dentro de la zona con sesión, el 404 conserva el menú. También es la respuesta de requireAdmin()
// a quien no es administrador, por eso no afirma que la página no exista.
export default function AppNotFound() {
  return (
    <EmptyState
      icon={FileQuestionIcon}
      title="No se encuentra esta página"
      description="Puede que la dirección esté mal escrita o que no tengas acceso a ella."
      action={
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Volver al inicio
        </Link>
      }
    />
  )
}
