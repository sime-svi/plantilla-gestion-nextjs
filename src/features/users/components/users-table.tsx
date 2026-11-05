import { UserRowActions } from "@/features/users/components/user-row-actions"
import type { UserDto } from "@/features/users/domain/types"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ROLE_LABELS } from "@/lib/current-user"
import { formatDate } from "@/lib/utils/format"

type UsersTableProps = {
  users: UserDto[]
  /** Quien mira la tabla: no puede desactivarse ni quitarse el rol a sí mismo. */
  currentUserId: string
}

export function UsersTable({ users, currentUserId }: UsersTableProps) {
  return (
    // overflow-hidden también encoge la caja al ancho de la página: sin él, en el móvil crece hasta
    // el ancho de la tabla y ensancha la página entera en lugar de desplazar la tabla dentro.
    <div className="overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Correo</TableHead>
            <TableHead>Rol</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Alta</TableHead>
            <TableHead className="w-12">
              <span className="sr-only">Acciones</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="font-medium">
                {user.name}
                {user.id === currentUserId ? (
                  <span className="ml-2 text-xs font-normal text-muted-foreground">(tú)</span>
                ) : null}
              </TableCell>
              <TableCell className="text-muted-foreground">{user.email}</TableCell>
              <TableCell>
                <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                  {ROLE_LABELS[user.role]}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant={user.active ? "outline" : "destructive"}>
                  {user.active ? "Activo" : "Desactivado"}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">{formatDate(user.createdAt)}</TableCell>
              <TableCell>
                <UserRowActions user={user} isSelf={user.id === currentUserId} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
