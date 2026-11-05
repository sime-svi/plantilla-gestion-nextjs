import { ChevronLeftIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/shared/page-header"
import { Delete{{Singular}}Dialog } from "@/features/{{plural}}/components/delete-{{singular}}-dialog"
import { {{Singular}}Detail } from "@/features/{{plural}}/components/{{singular}}-detail"
import { Edit{{Singular}}Dialog } from "@/features/{{plural}}/components/edit-{{singular}}-dialog"
import { canDelete{{Singular}} } from "@/features/{{plural}}/domain/permissions"
import { find{{Singular}} } from "@/features/{{plural}}/server/queries"
import { requireUser } from "@/server/auth/session"

export async function generateMetadata({ params }: PageProps<"/{{plural}}/[id]">): Promise<Metadata> {
  const actor = await requireUser()
  const item = await find{{Singular}}(actor, (await params).id)
  return { title: item?.nombre ?? "{{EtiquetaSingular}}" }
}

export default async function {{Singular}}Page({ params }: PageProps<"/{{plural}}/[id]">) {
  const actor = await requireUser()
  const item = await find{{Singular}}(actor, (await params).id)
  if (!item) notFound()

  return (
    <div className="grid gap-6">
      <Link
        href="/{{plural}}"
        className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeftIcon className="size-4" aria-hidden />
        {{Etiqueta}}
      </Link>
      <PageHeader
        title={item.nombre}
        actions={
          <>
            <Edit{{Singular}}Dialog item={item} />
            {canDelete{{Singular}}(actor) ? <Delete{{Singular}}Dialog item={item} /> : null}
          </>
        }
      />
      <{{Singular}}Detail item={item} />
    </div>
  )
}
