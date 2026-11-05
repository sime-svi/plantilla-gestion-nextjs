"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { PlusIcon } from "lucide-react"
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
  empty{{Singular}}Values,
} from "@/features/{{plural}}/components/{{singular}}-fields"
import {
  type Create{{Singular}}Input,
  type {{Singular}}FormValues,
  create{{Singular}}Schema,
} from "@/features/{{plural}}/domain/schemas"
import { create{{Singular}}Action } from "@/features/{{plural}}/server/actions"
import { setServerFieldErrors } from "@/lib/forms"

export function Create{{Singular}}Dialog() {
  const [open, setOpen] = useState(false)
  const form = useForm<{{Singular}}FormValues, unknown, Create{{Singular}}Input>({
    resolver: zodResolver(create{{Singular}}Schema),
    defaultValues: empty{{Singular}}Values,
  })

  async function onSubmit(values: Create{{Singular}}Input) {
    const result = await create{{Singular}}Action(values)
    if (result.ok) {
      toast.success(`{{EtiquetaSingular}} ${values.nombre} cread{{o}}`)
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
        Nuev{{o}} {{etiquetaSingular}}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form method="post" onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Nuev{{o}} {{etiquetaSingular}}</DialogTitle>
            <DialogDescription>Solo el nombre es obligatorio.</DialogDescription>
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
