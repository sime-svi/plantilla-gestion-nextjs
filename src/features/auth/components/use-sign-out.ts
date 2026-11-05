"use client"

import { useTransition } from "react"
import { authClient } from "@/lib/auth-client"

export function useSignOut() {
  const [isPending, startTransition] = useTransition()

  function signOut() {
    startTransition(async () => {
      await authClient.signOut()
      // Recarga completa: Next conserva las pantallas visitadas con su estado (ADR-009), y en un
      // ordenador compartido no puede quedar en memoria nada de quien acaba de salir. Es lo que
      // recomienda la guía "Preserving UI state" de Next para cerrar sesión.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- recarga completa a propósito
      window.location.href = "/login"
    })
  }

  return { signOut, isPending }
}
