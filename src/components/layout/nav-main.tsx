"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { isActivePath, navigation, visibleNavigation } from "@/config/navigation"
import type { Role } from "@/lib/current-user"

// Con Cache Components, usePathname puede necesitar una zona de carga en las rutas con parámetros
// (/clientes/[id]): este componente siempre se pinta dentro de un <Suspense>.
export function NavMain({ role }: { role: Role }) {
  const pathname = usePathname()

  return visibleNavigation(navigation, role).map((group) => (
    <SidebarGroup key={group.label}>
      <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
      <SidebarMenu>
        {group.items.map((item) => {
          const active = isActivePath(pathname, item.href)
          return (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                isActive={active}
                tooltip={item.title}
                render={<Link href={item.href} aria-current={active ? "page" : undefined} />}
              >
                <item.icon />
                <span>{item.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  ))
}
