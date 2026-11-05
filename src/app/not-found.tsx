import { FileQuestionIcon } from "lucide-react"
import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import { buttonVariants } from "@/components/ui/button"

// 404 para cualquier dirección que no corresponde a ninguna ruta, con sesión o sin ella.
export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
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
    </main>
  )
}
