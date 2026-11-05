"use client"

import { EllipsisIcon, KeyRoundIcon, PencilIcon, PowerIcon } from "lucide-react"
import { useState, useTransition } from "react"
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
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { EditUserDialog } from "@/features/users/components/edit-user-dialog"
import { ResetPasswordDialog } from "@/features/users/components/reset-password-dialog"
import type { UserDto } from "@/features/users/domain/types"
import { setUserActiveAction } from "@/features/users/server/actions"

type OpenDialog = "edit" | "password" | "active" | null

export function UserRowActions({ user, isSelf }: { user: UserDto; isSelf: boolean }) {
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null)
  const [isPending, startTransition] = useTransition()

  function toggleActive() {
    startTransition(async () => {
      const result = await setUserActiveAction({ id: user.id, active: !user.active })
      if (result.ok) {
        toast.success(user.active ? `${user.name} desactivado` : `${user.name} reactivado`)
        setOpenDialog(null)
      } else {
        toast.error(result.error.message)
      }
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label={`Acciones para ${user.name}`} />
          }
        >
          <EllipsisIcon aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuItem onClick={() => setOpenDialog("edit")}>
            <PencilIcon aria-hidden />
            Editar
          </DropdownMenuItem>
          {isSelf ? null : (
            <>
              <DropdownMenuItem onClick={() => setOpenDialog("password")}>
                <KeyRoundIcon aria-hidden />
                Cambiar contraseña
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant={user.active ? "destructive" : "default"}
                onClick={() => setOpenDialog("active")}
              >
                <PowerIcon aria-hidden />
                {user.active ? "Desactivar" : "Reactivar"}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <EditUserDialog
        user={user}
        isSelf={isSelf}
        open={openDialog === "edit"}
        onOpenChange={(open) => setOpenDialog(open ? "edit" : null)}
      />
      {isSelf ? null : (
        <ResetPasswordDialog
          user={user}
          open={openDialog === "password"}
          onOpenChange={(open) => setOpenDialog(open ? "password" : null)}
        />
      )}

      <AlertDialog
        open={openDialog === "active"}
        onOpenChange={(open) => setOpenDialog(open ? "active" : null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {user.active ? `¿Desactivar a ${user.name}?` : `¿Reactivar a ${user.name}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {user.active
                ? "No podrá entrar y sus sesiones abiertas se cerrarán al momento. No se borra nada: se puede reactivar cuando haga falta."
                : "Podrá volver a entrar con su contraseña de siempre."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant={user.active ? "destructive" : "default"}
              onClick={toggleActive}
              disabled={isPending}
            >
              {user.active ? "Desactivar" : "Reactivar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
