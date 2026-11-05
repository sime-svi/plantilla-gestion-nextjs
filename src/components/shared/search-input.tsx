"use client"

import { LoaderCircleIcon, SearchIcon } from "lucide-react"
import type { Route } from "next"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useTransition } from "react"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"

const DEBOUNCE_MS = 300

/**
 * Búsqueda de un listado. Vive en la URL (?q=), así que se puede compartir y sobrevive a una
 * recarga. Lee los parámetros de la petición: con Cache Components va dentro de un <Suspense>.
 */
export function SearchInput({ placeholder }: { placeholder: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timeout.current), [])

  function search(value: string) {
    clearTimeout(timeout.current)
    timeout.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams)
      const query = value.trim()
      if (query) params.set("q", query)
      else params.delete("q")
      // Una búsqueda nueva empieza en la primera página.
      params.delete("page")
      const url = params.size > 0 ? `${pathname}?${params}` : pathname
      startTransition(() => router.replace(url as Route))
    }, DEBOUNCE_MS)
  }

  return (
    <div className="relative w-full max-w-sm">
      <SearchIcon
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        defaultValue={searchParams.get("q") ?? ""}
        onChange={(event) => search(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="pr-8 pl-8"
      />
      {isPending ? (
        <LoaderCircleIcon
          aria-hidden
          className="absolute top-1/2 right-2.5 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
        />
      ) : null}
    </div>
  )
}

export function SearchInputSkeleton() {
  return <Skeleton className="h-8 w-full max-w-sm" />
}
