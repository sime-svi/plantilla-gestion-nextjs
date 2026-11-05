import "server-only"
import { env } from "@/server/env"
import { createConsoleEmailSender } from "@/server/integrations/email/console"
import type { EmailSender } from "@/server/integrations/email/port"
import { createSmtpEmailSender } from "@/server/integrations/email/smtp"

function createEmailSender(): EmailSender {
  if (env.EMAIL_DRIVER === "console") return createConsoleEmailSender(env.EMAIL_FROM)

  // env.ts ya exige SMTP_HOST con EMAIL_DRIVER=smtp; esta comprobación es para TypeScript.
  if (!env.SMTP_HOST) throw new Error("Falta SMTP_HOST")
  return createSmtpEmailSender({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    user: env.SMTP_USER,
    password: env.SMTP_PASSWORD,
    from: env.EMAIL_FROM,
  })
}

/** El correo de la aplicación, según EMAIL_DRIVER: consola (por defecto) o SMTP. */
export const emailSender = createEmailSender()
