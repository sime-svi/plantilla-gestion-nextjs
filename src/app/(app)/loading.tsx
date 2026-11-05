import { Skeleton } from "@/components/ui/skeleton"

export default function AppLoading() {
  return (
    <div className="grid gap-6" aria-busy aria-label="Cargando">
      <div className="grid gap-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  )
}
