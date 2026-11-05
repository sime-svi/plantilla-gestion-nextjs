"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { PencilIcon } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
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
import {
  {{Singular}}Fields,
  to{{Singular}}FormValues,
} from "@/features/{{plural}}/components/{{singular}}-fields"
import {
  type Create{{Singular}}Input,
  type {{Singular}}FormValues,
  create{{Singular}}Schema,
} from "@/features/{{plural}}/domain/schemas"
import type { {{Singular}}Dto } from "@/features/{{plural}}/domain/types"
import { update{{Singular}}Action } from "@/features/{{plural}}/server/actions"
import { setServerFieldErrors } from "@/lib/forms"

export function Edit{{Singular}}Dialog({ item }: { item: {{Singular}}Dto }) {
  const [open, setOpen] = useState(false)
  // Valida con el esquema del alta, que tiene los mismos campos; el identificador se añade al
  // enviar y la acción valida el conjunto con el esquema de la edición.
  const form = useForm<{{Singular}}FormValues, unknown, Create{{Singular}}Input>({
    resolver: zodResolver(create{{Singular}}Schema),
    values: to{{Singular}}FormValues(item),
  })

  async function onSubmit(values: Create{{Singular}}Input) {
    const result = await update{{Singular}}Action({ id: item.id, ...values })
    if (result.ok) {
      toast.success("Cambios guardados")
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
      <DialogTrigger render={<Button variant="outline" />}>
        <PencilIcon aria-hidden />
        Editar
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form method="post" onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Editar {{etiquetaSingular}}</DialogTitle>
            <DialogDescription>{item.nombre}</DialogDescription>
          </DialogHeader>
          <{{Singular}}Fields control={form.control} />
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
