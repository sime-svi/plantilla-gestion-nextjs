import { Skeleton } from "@/components/ui/skeleton"
import { SidebarGroup, SidebarMenu, SidebarMenuItem } from "@/components/ui/sidebar"

// Anchos fijos a propósito: el esqueleto de shadcn/ui los elige al azar, y el servidor y el
// navegador sacarían valores distintos al pintar la misma página.
const NAV_WIDTHS = ["w-24", "w-32", "w-20"]

export function NavSkeleton() {
  return (
    <SidebarGroup>
      <SidebarMenu>
        {NAV_WIDTHS.map((width) => (
          <SidebarMenuItem key={width} className="flex h-8 items-center gap-2 px-2">
            <Skeleton className="size-4 rounded-md" />
            <Skeleton className={`h-4 ${width} group-data-[collapsible=icon]:hidden`} />
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}

export function UserMenuSkeleton() {
  return (
    <div className="flex h-12 items-center gap-2 px-2">
      <Skeleton className="size-8 rounded-lg" />
      <div className="grid flex-1 gap-1.5 group-data-[collapsible=icon]:hidden">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-3 w-32" />
      </div>
    </div>
  )
}
