"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { PlusIcon } from "lucide-react"
import { useState } from "react"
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
  DialogTrigger,
} from "@/components/ui/dialog"
import { FieldGroup } from "@/components/ui/field"
import { roleOptions } from "@/features/users/components/role-options"
import {
  type CreateUserInput,
  type CreateUserValues,
  createUserSchema,
} from "@/features/users/domain/schemas"
import { createUserAction } from "@/features/users/server/actions"
import { setServerFieldErrors } from "@/lib/forms"
import { MIN_PASSWORD_LENGTH } from "@/lib/password"

export function CreateUserDialog() {
  const [open, setOpen] = useState(false)
  const form = useForm<CreateUserValues, unknown, CreateUserInput>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { name: "", email: "", role: "user", password: "" },
  })

  async function onSubmit(values: CreateUserInput) {
    const result = await createUserAction(values)
    if (result.ok) {
      toast.success(`Usuario ${values.email} creado`)
      form.reset()
      setOpen(false)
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
        setOpen(next)
        if (!next) form.reset()
      }}
    >
      <DialogTrigger render={<Button />}>
        <PlusIcon aria-hidden />
        Nuevo usuario
      </DialogTrigger>
      <DialogContent>
        <form
          method="post"
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="grid gap-4"
        >
          <DialogHeader>
            <DialogTitle>Nuevo usuario</DialogTitle>
            <DialogDescription>
              Podrá entrar con este correo y la contraseña que le pongas. Pásasela por un canal
              seguro y pídele que la cambie desde Mi cuenta.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <TextField control={form.control} name="name" label="Nombre" autoComplete="off" />
            <TextField
              control={form.control}
              name="email"
              label="Correo"
              type="email"
              autoComplete="off"
            />
            <SelectField control={form.control} name="role" label="Rol" options={roleOptions} />
            <TextField
              control={form.control}
              name="password"
              label="Contraseña"
              type="password"
              autoComplete="new-password"
              description={`Al menos ${MIN_PASSWORD_LENGTH} caracteres.`}
            />
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancelar</DialogClose>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Creando…" : "Crear usuario"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
