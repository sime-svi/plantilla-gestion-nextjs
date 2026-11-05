import { Skeleton } from "@/components/ui/skeleton"

export default function {{Plural}}Loading() {
  return (
    <div className="grid gap-6" aria-busy aria-label="Cargando {{etiqueta}}">
      <div className="flex items-start justify-between gap-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-8 w-36" />
      </div>
      <Skeleton className="h-8 w-full max-w-sm" />
      <Skeleton className="h-72 w-full rounded-xl" />
    </div>
  )
}
