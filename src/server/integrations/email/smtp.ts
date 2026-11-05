import "server-only"
import nodemailer from "nodemailer"
import type { EmailMessage, EmailSender } from "@/server/integrations/email/port"

export type SmtpConfig = {
  host: string
  port: number
  /** true con el puerto 465 (TLS desde el principio); false con 587 o 25 (STARTTLS). */
  secure: boolean
  user?: string
  password?: string
  from: string
}

/**
 * Adaptador real: envía por SMTP. Sirve para cualquier proveedor (Microsoft 365, Gmail, Amazon
 * SES...) y para Mailpit, el buzón de pruebas de desarrollo.
 */
export function createSmtpEmailSender(config: SmtpConfig): EmailSender {
  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.user ? { user: config.user, pass: config.password } : undefined,
    // Los valores por defecto de nodemailer esperan hasta 2 minutos a un servidor caído, y quien
    // guarda un formulario esperaría con ellos. Mejor fallar pronto y dejarlo en el registro.
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  })

  return {
    async send(message: EmailMessage) {
      await transport.sendMail({ from: config.from, ...message })
    },
  }
}
