"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { TextField } from "@/components/shared/form-fields"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FieldGroup } from "@/components/ui/field"
import {
  type ResetUserPasswordInput,
  resetUserPasswordSchema,
} from "@/features/users/domain/schemas"
import type { UserDto } from "@/features/users/domain/types"
import { resetUserPasswordAction } from "@/features/users/server/actions"
import { setServerFieldErrors } from "@/lib/forms"
import { MIN_PASSWORD_LENGTH } from "@/lib/password"

type ResetPasswordDialogProps = {
  user: UserDto
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ResetPasswordDialog({ user, open, onOpenChange }: ResetPasswordDialogProps) {
  const form = useForm({
    resolver: zodResolver(resetUserPasswordSchema),
    defaultValues: { id: user.id, password: "" },
  })

  async function onSubmit(values: ResetUserPasswordInput) {
    const result = await resetUserPasswordAction(values)
    if (result.ok) {
      toast.success(`Contraseña de ${user.name} cambiada`)
      form.reset()
      onOpenChange(false)
      return
    }
    if (!setServerFieldErrors(form.setError, result.error.fieldErrors)) {
      toast.error(result.error.message)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) form.reset()
      }}
    >
      <DialogContent>
        <form
          method="post"
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="grid gap-4"
        >
          <DialogHeader>
            <DialogTitle>Cambiar la contraseña</DialogTitle>
            <DialogDescription>
              {user.name} tendrá que volver a entrar con la contraseña nueva: sus sesiones abiertas
              se cerrarán.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <TextField
              control={form.control}
              name="password"
              label="Contraseña nueva"
              type="password"
              autoComplete="new-password"
              description={`Al menos ${MIN_PASSWORD_LENGTH} caracteres.`}
            />
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancelar</DialogClose>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Cambiando…" : "Cambiar contraseña"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
