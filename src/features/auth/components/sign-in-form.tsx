"use client"

import { type FormEvent, useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { signInSchema } from "@/features/auth/domain/schemas"
import { signInErrorMessage } from "@/features/auth/domain/sign-in-errors"
import { authClient } from "@/lib/auth-client"
import { type FieldErrors, validationErrorFromZod } from "@/lib/errors"

type SignInFormProps = {
  /** Ruta interna a la que volver después de entrar, ya validada en el servidor. */
  callbackUrl: string
}

export function SignInForm({ callbackUrl }: SignInFormProps) {
  const [isPending, startTransition] = useTransition()
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const parsed = signInSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    })

    if (!parsed.success) {
      setFieldErrors(validationErrorFromZod(parsed.error).fieldErrors)
      setFormError(null)
      return
    }

    setFieldErrors({})
    startTransition(async () => {
      // Entrar pasa por la ruta de Better Auth y no por una Server Action: así se aplica su
      // límite de intentos contra quien prueba contraseñas.
      const { error } = await authClient.signIn.email(parsed.data)
      if (error) {
        setFormError(signInErrorMessage(error))
        return
      }
      // Recarga completa y no navegación del router: Next conserva las pantallas visitadas con su
      // estado (ADR-009), y tras un cambio de sesión no debe quedar nada de la anterior en
      // memoria, ni la contraseña escrita en este formulario. callbackUrl llega validado por
      // safeRedirectPath: siempre es una ruta interna.
      window.location.href = callbackUrl
    })
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-xl">Entrar</CardTitle>
        <CardDescription>Accede con tu correo y tu contraseña.</CardDescription>
      </CardHeader>
      <CardContent>
        <form method="post" onSubmit={handleSubmit} noValidate className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Correo</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
            />
            {fieldErrors.email ? (
              <p id="email-error" className="text-sm text-destructive">
                {fieldErrors.email[0]}
              </p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? "password-error" : undefined}
            />
            {fieldErrors.password ? (
              <p id="password-error" className="text-sm text-destructive">
                {fieldErrors.password[0]}
              </p>
            ) : null}
          </div>

          {formError ? (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          ) : null}

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? "Entrando…" : "Entrar"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
