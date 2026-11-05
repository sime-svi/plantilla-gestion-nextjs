import { Skeleton } from "@/components/ui/skeleton"

export default function {{Singular}}Loading() {
  return (
    <div className="grid gap-6" aria-busy aria-label="Cargando {{el}} {{etiquetaSingular}}">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-8 w-64 max-w-full" />
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  )
}
