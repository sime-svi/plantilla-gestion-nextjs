"use client"

import { type ReactNode, useState, useSyncExternalStore } from "react"
import { SidebarProvider } from "@/components/ui/sidebar"

// shadcn/ui guarda en una cookie si el menú lateral estaba plegado. Leerla en el layout lo haría
// depender de la petición y se perdería la carga instantánea (ADR-009), así que se lee aquí: el
// servidor pinta el menú abierto y, si estaba plegado, se pliega al cargar en el navegador.
const SIDEBAR_COOKIE = "sidebar_state"

function readSavedOpen(): boolean {
  return !document.cookie.split("; ").includes(`${SIDEBAR_COOKIE}=false`)
}

// La cookie no avisa de sus cambios: se lee al cargar y, a partir de ahí, manda el estado.
function subscribe(): () => void {
  return () => {}
}

export function AppSidebarProvider({ children }: { children: ReactNode }) {
  const savedOpen = useSyncExternalStore(subscribe, readSavedOpen, () => true)
  const [open, setOpen] = useState<boolean | null>(null)

  return (
    <SidebarProvider open={open ?? savedOpen} onOpenChange={setOpen}>
      {children}
    </SidebarProvider>
  )
}
