"use client"

import { Trash2Icon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { delete{{Singular}}Action } from "@/features/{{plural}}/server/actions"

export function Delete{{Singular}}Dialog({ item }: { item: { id: string; nombre: string } }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function confirmDelete() {
    startTransition(async () => {
      const result = await delete{{Singular}}Action({ id: item.id })
      if (!result.ok) {
        toast.error(result.error.message)
        return
      }
      toast.success(`{{EtiquetaSingular}} ${item.nombre} borrad{{o}}`)
      router.replace("/{{plural}}")
    })
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>
        <Trash2Icon aria-hidden />
        Borrar
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Borrar {item.nombre}?</AlertDialogTitle>
          <AlertDialogDescription>
            Dejará de aparecer en la aplicación. Sus datos se conservan en la base de datos, por si
            hubiera que recuperarl{{o}}.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={confirmDelete} disabled={isPending}>
            Borrar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
