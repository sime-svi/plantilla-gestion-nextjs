import { LayoutDashboardIcon } from "lucide-react"
import type { Metadata } from "next"
import { EmptyState } from "@/components/shared/empty-state"
import { PageHeader } from "@/components/shared/page-header"
import { isAdmin } from "@/lib/current-user"
import { requireUser } from "@/server/auth/session"

export const metadata: Metadata = {
  title: "Inicio",
}

export default async function HomePage() {
  const user = await requireUser()

  return (
    <div className="grid gap-6">
      <PageHeader
        title={`Hola, ${user.name}`}
        description={`Has entrado como ${isAdmin(user) ? "administrador" : "usuario"}.`}
      />
      <EmptyState
        icon={LayoutDashboardIcon}
        title="Todavía no hay nada que mostrar"
        description="Cuando el proyecto tenga módulos, su resumen aparecerá aquí."
      />
    </div>
  )
}
