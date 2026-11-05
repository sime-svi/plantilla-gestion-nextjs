import type { Metadata, Route } from "next"
import { redirect } from "next/navigation"
import { SignInForm } from "@/features/auth/components/sign-in-form"
import { safeRedirectPath } from "@/lib/utils/redirect"
import { getCurrentUser } from "@/server/auth/session"

export const metadata: Metadata = {
  title: "Entrar",
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { callbackUrl } = await searchParams
  const destination = safeRedirectPath(typeof callbackUrl === "string" ? callbackUrl : undefined)

  // Quien ya tiene una sesión válida no tiene nada que hacer aquí. Se comprueba contra la base de
  // datos y no en el proxy: una cookie caducada no debe provocar un bucle de redirecciones.
  // safeRedirectPath garantiza que es una ruta interna.
  if (await getCurrentUser()) redirect(destination as Route)

  return <SignInForm callbackUrl={destination} />
}
