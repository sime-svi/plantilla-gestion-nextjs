import "server-only"
import { env } from "@/server/env"
import type { EmailMessage, EmailSender } from "@/server/integrations/email/port"
import { logger } from "@/server/logger"

/**
 * Adaptador local: no envía nada, escribe el correo en el registro del servidor. Es el de por
 * defecto, así que en desarrollo nunca sale un correo de verdad por accidente.
 */
export function createConsoleEmailSender(from: string): EmailSender {
  return {
    async send(message: EmailMessage) {
      if (env.NODE_ENV === "production") {
        // En producción, que no se envíe tiene que verse en el registro, sin copiar el contenido.
        logger.warn("email.not_sent", {
          reason: "EMAIL_DRIVER=console",
          to: message.to,
          subject: message.subject,
        })
        return
      }
      logger.info("email.console", {
        from,
        to: message.to,
        subject: message.subject,
        text: message.text,
      })
    },
  }
}
