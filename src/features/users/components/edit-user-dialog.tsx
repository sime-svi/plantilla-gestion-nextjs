"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { SelectField, TextField } from "@/components/shared/form-fields"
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
import { roleOptions } from "@/features/users/components/role-options"
import { type UpdateUserInput, updateUserSchema } from "@/features/users/domain/schemas"
import type { UserDto } from "@/features/users/domain/types"
import { updateUserAction } from "@/features/users/server/actions"
import { setServerFieldErrors } from "@/lib/forms"

type EditUserDialogProps = {
  user: UserDto
  isSelf: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditUserDialog({ user, isSelf, open, onOpenChange }: EditUserDialogProps) {
  const form = useForm({
    resolver: zodResolver(updateUserSchema),
    values: { id: user.id, name: user.name, role: user.role },
  })

  async function onSubmit(values: UpdateUserInput) {
    const result = await updateUserAction(values)
    if (result.ok) {
      toast.success("Cambios guardados")
      onOpenChange(false)
      return
    }
    if (!setServerFieldErrors(form.setError, result.error.fieldErrors)) {
      toast.error(result.error.message)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form
          method="post"
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="grid gap-4"
        >
          <DialogHeader>
            <DialogTitle>Editar usuario</DialogTitle>
            <DialogDescription>{user.email}</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <TextField control={form.control} name="name" label="Nombre" autoComplete="off" />
            {isSelf ? null : (
              <SelectField control={form.control} name="role" label="Rol" options={roleOptions} />
            )}
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancelar</DialogClose>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
