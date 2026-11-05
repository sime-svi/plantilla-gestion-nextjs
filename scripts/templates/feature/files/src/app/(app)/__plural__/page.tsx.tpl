import { FolderIcon } from "lucide-react"
import type { Metadata } from "next"
import { Suspense } from "react"
import { EmptyState } from "@/components/shared/empty-state"
import { PageHeader } from "@/components/shared/page-header"
import { PaginationNav } from "@/components/shared/pagination-nav"
import { SearchInput, SearchInputSkeleton } from "@/components/shared/search-input"
import { Create{{Singular}}Dialog } from "@/features/{{plural}}/components/create-{{singular}}-dialog"
import { {{Plural}}Table } from "@/features/{{plural}}/components/{{plural}}-table"
import { list{{Plural}} } from "@/features/{{plural}}/server/queries"
import { requireUser } from "@/server/auth/session"

export const metadata: Metadata = {
  title: "{{Etiqueta}}",
}

export default async function {{Plural}}Page({ searchParams }: PageProps<"/{{plural}}">) {
  const actor = await requireUser()
  const params = await searchParams
  const data = await list{{Plural}}(actor, params)
  const searching = Boolean(params.q)

  return (
    <div className="grid gap-6">
      <PageHeader title="{{Etiqueta}}" actions={<Create{{Singular}}Dialog />} />
      <Suspense fallback={<SearchInputSkeleton />}>
        <SearchInput placeholder="Buscar por nombre" />
      </Suspense>
      {data.items.length > 0 ? (
        <{{Plural}}Table items={data.items} />
      ) : (
        <EmptyState
          icon={FolderIcon}
          title={searching ? "{{Ningun}} {{etiquetaSingular}} coincide con la búsqueda" : "Todavía no hay {{etiqueta}}"}
          description={searching ? "Prueba con otro nombre." : "Da de alta {{el}} primer{{o}} con «Nuev{{o}} {{etiquetaSingular}}»."}
        />
      )}
      <PaginationNav
        pathname="/{{plural}}"
        page={data.page}
        pageCount={data.pageCount}
        searchParams={params}
      />
    </div>
  )
}
