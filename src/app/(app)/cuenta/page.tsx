import type { Metadata } from "next"
import { DetailItem, DetailList } from "@/components/shared/detail-list"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChangePasswordForm } from "@/features/auth/components/change-password-form"
import { ROLE_LABELS } from "@/lib/current-user"
import { requireUser } from "@/server/auth/session"

export const metadata: Metadata = {
  title: "Mi cuenta",
}

export default async function AccountPage() {
  const user = await requireUser()

  return (
    <div className="grid gap-6">
      <PageHeader title="Mi cuenta" description="Tus datos de acceso a la aplicación." />

      <Card>
        <CardHeader>
          <CardTitle>Datos</CardTitle>
          <CardDescription>
            Si alguno no es correcto, pide a un administrador que lo cambie.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DetailList>
            <DetailItem label="Nombre">{user.name}</DetailItem>
            <DetailItem label="Correo">{user.email}</DetailItem>
            <DetailItem label="Rol">{ROLE_LABELS[user.role]}</DetailItem>
          </DetailList>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Cambiar la contraseña</CardTitle>
          <CardDescription>
            Al cambiarla se cierran tus sesiones abiertas en otros navegadores.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm email={user.email} />
        </CardContent>
      </Card>
    </div>
  )
}
