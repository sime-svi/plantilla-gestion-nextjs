import { UsersIcon } from "lucide-react"
import type { Metadata } from "next"
import { Suspense } from "react"
import { EmptyState } from "@/components/shared/empty-state"
import { PageHeader } from "@/components/shared/page-header"
import { PaginationNav } from "@/components/shared/pagination-nav"
import { SearchInput, SearchInputSkeleton } from "@/components/shared/search-input"
import { CreateUserDialog } from "@/features/users/components/create-user-dialog"
import { UsersTable } from "@/features/users/components/users-table"
import { listUsers } from "@/features/users/server/queries"
import { requireAdmin } from "@/server/auth/session"

export const metadata: Metadata = {
  title: "Usuarios",
}

export default async function UsersPage({ searchParams }: PageProps<"/usuarios">) {
  const actor = await requireAdmin()
  const params = await searchParams
  const users = await listUsers(actor, params)
  const searching = Boolean(params.q)

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Usuarios"
        description="Quién puede entrar en la aplicación y con qué rol."
        actions={<CreateUserDialog />}
      />
      <Suspense fallback={<SearchInputSkeleton />}>
        <SearchInput placeholder="Buscar por nombre o correo" />
      </Suspense>
      {users.items.length > 0 ? (
        <UsersTable users={users.items} currentUserId={actor.id} />
      ) : (
        <EmptyState
          icon={UsersIcon}
          title={searching ? "Ningún usuario coincide con la búsqueda" : "Todavía no hay usuarios"}
          description={searching ? "Prueba con otro nombre o correo." : undefined}
        />
      )}
      <PaginationNav
        pathname="/usuarios"
        page={users.page}
        pageCount={users.pageCount}
        searchParams={params}
      />
    </div>
  )
}
