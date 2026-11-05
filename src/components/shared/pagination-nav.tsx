import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import type { Route } from "next"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "cn"

type PaginationNavProps = {
  /** Ruta del listado, por ejemplo "/usuarios". */
  pathname: Route
  page: number
  pageCount: number
  /** Parámetros actuales de la URL: se conservan al cambiar de página (la búsqueda, por ejemplo). */
  searchParams: Record<string, string | string[] | undefined>
}

export function PaginationNav({ pathname, page, pageCount, searchParams }: PaginationNavProps) {
  if (pageCount <= 1) return null

  const hrefFor = (target: number) => {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(searchParams)) {
      const first = Array.isArray(value) ? value[0] : value
      if (first && key !== "page") params.set(key, first)
    }
    if (target > 1) params.set("page", String(target))
    return (params.size > 0 ? `${pathname}?${params}` : pathname) as Route
  }

  const linkClass = buttonVariants({ variant: "outline", size: "sm" })
  const disabledClass = cn(linkClass, "pointer-events-none opacity-50")

  return (
    <nav aria-label="Paginación" className="flex items-center justify-between gap-4">
      <p className="text-sm text-muted-foreground">
        Página {page} de {pageCount}
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={hrefFor(page - 1)} className={linkClass}>
            <ChevronLeftIcon aria-hidden />
            Anterior
          </Link>
        ) : (
          <span aria-disabled className={disabledClass}>
            <ChevronLeftIcon aria-hidden />
            Anterior
          </span>
        )}
        {page < pageCount ? (
          <Link href={hrefFor(page + 1)} className={linkClass}>
            Siguiente
            <ChevronRightIcon aria-hidden />
          </Link>
        ) : (
          <span aria-disabled className={disabledClass}>
            Siguiente
            <ChevronRightIcon aria-hidden />
          </span>
        )}
      </div>
    </nav>
  )
}
