import { type ReactNode, Suspense } from "react"
import { AppHeader } from "@/components/layout/app-header"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { AppSidebarProvider } from "@/components/layout/app-sidebar-provider"
import { NavSkeleton, UserMenuSkeleton } from "@/components/layout/sidebar-skeletons"
import { SidebarInset } from "@/components/ui/sidebar"
import { UserMenu } from "@/features/auth/components/user-menu"
import { SidebarNavigation } from "./_components/sidebar-navigation"

// Estructura de la zona con sesión. El layout no lee la sesión (ADR-009): menú lateral, cabecera y
// esqueletos se sirven al instante, y lo que depende del usuario (la navegación según su rol y su
// menú) llega después, cada cosa en su zona de carga.
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AppSidebarProvider>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:shadow-md"
      >
        Saltar al contenido
      </a>
      <AppSidebar
        navigation={
          <Suspense fallback={<NavSkeleton />}>
            <SidebarNavigation />
          </Suspense>
        }
        userMenu={
          <Suspense fallback={<UserMenuSkeleton />}>
            <UserMenu />
          </Suspense>
        }
      />
      <SidebarInset>
        <AppHeader />
        <div id="contenido" className="mx-auto w-full max-w-6xl flex-1 p-6">
          {children}
        </div>
      </SidebarInset>
    </AppSidebarProvider>
  )
}
