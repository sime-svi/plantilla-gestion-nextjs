import Link from "next/link"
import type { ReactNode } from "react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { siteConfig } from "@/config/site"

type AppSidebarProps = {
  /** Navegación. Depende del rol, así que llega dentro de su propia zona de carga. */
  navigation: ReactNode
  /** Menú de usuario, también dentro de su zona de carga. */
  userMenu: ReactNode
}

export function AppSidebar({ navigation, userMenu }: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/" />}>
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground"
              >
                {siteConfig.name.charAt(0)}
              </span>
              <span className="truncate font-semibold">{siteConfig.name}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>{navigation}</SidebarContent>
      <SidebarFooter>{userMenu}</SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
