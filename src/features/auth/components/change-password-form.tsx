"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { TextField } from "@/components/shared/form-fields"
import { Button } from "@/components/ui/button"
import { FieldGroup } from "@/components/ui/field"
import { type ChangePasswordInput, changePasswordSchema } from "@/features/auth/domain/schemas"
import { authClient } from "@/lib/auth-client"
import { MIN_PASSWORD_LENGTH } from "@/lib/password"

export function ChangePasswordForm({ email }: { email: string }) {
  const form = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  })

  async function onSubmit(values: ChangePasswordInput) {
    // Pasa por la ruta de Better Auth, como entrar: así aplica su límite de intentos a quien
    // pruebe contraseñas actuales con una sesión ajena abierta.
    const { error } = await authClient.changePassword({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
      // Las demás sesiones (otro navegador, un ordenador compartido) se cierran; esta no.
      revokeOtherSessions: true,
    })

    if (!error) {
      toast.success("Contraseña cambiada. Se han cerrado tus demás sesiones.")
      form.reset()
      return
    }
    if (error.code === "INVALID_PASSWORD") {
      form.setError("currentPassword", { message: "No es tu contraseña actual" })
      return
    }
    toast.error(
      error.status === 429
        ? "Demasiados intentos. Espera un minuto antes de volver a probar."
        : "No se ha podido cambiar la contraseña. Inténtalo de nuevo.",
    )
  }

  return (
    <form
      method="post"
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="grid max-w-md gap-6"
    >
      {/* El gestor de contraseñas del navegador lo usa para saber de qué cuenta es la nueva. */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      <FieldGroup>
        <TextField
          control={form.control}
          name="currentPassword"
          label="Contraseña actual"
          type="password"
          autoComplete="current-password"
        />
        <TextField
          control={form.control}
          name="newPassword"
          label="Contraseña nueva"
          type="password"
          autoComplete="new-password"
          description={`Al menos ${MIN_PASSWORD_LENGTH} caracteres.`}
        />
        <TextField
          control={form.control}
          name="confirmPassword"
          label="Repite la contraseña nueva"
          type="password"
          autoComplete="new-password"
        />
      </FieldGroup>
      <div>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Cambiando…" : "Cambiar contraseña"}
        </Button>
      </div>
    </form>
  )
}
