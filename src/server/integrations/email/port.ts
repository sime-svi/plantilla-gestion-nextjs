import "server-only"

// Puerto del correo (ADR-005): lo único que el resto de la aplicación sabe de enviar correos.
// Cambiar de proveedor es escribir otro adaptador y elegirlo en client.ts, sin tocar los módulos.

export type EmailMessage = {
  to: string
  subject: string
  /** Texto plano: lo muestran todos los programas de correo. */
  text: string
  /** Versión con formato, opcional. */
  html?: string
}

export type EmailSender = {
  send(message: EmailMessage): Promise<void>
}
