import "server-only"
import { z } from "zod"

// Única puerta de entrada a las variables de entorno del servidor: nada fuera de este archivo
// lee process.env. Si falta una variable o tiene un formato incorrecto, la aplicación no
// arranca y el error dice cuál es, en lugar de fallar más tarde en mitad de una petición.

// En el .env, una variable opcional sin valor (SMTP_USER=) llega como texto vacío: cuenta como
// ausente, para que se aplique su valor por defecto.
const emptyAsMissing = (value: unknown) => (value === "" ? undefined : value)

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATABASE_URL: z.url(),
    BETTER_AUTH_SECRET: z
      .string()
      .min(32, "Tiene que tener al menos 32 caracteres: genera uno con `openssl rand -base64 32`"),
    BETTER_AUTH_URL: z.url(),

    // Correo: "console" lo escribe en el registro sin enviarlo; "smtp" lo envía de verdad.
    EMAIL_DRIVER: z.preprocess(emptyAsMissing, z.enum(["console", "smtp"]).default("console")),
    EMAIL_FROM: z.preprocess(
      emptyAsMissing,
      z.string().default("Plantilla <no-responder@plantilla.local>"),
    ),
    SMTP_HOST: z.preprocess(emptyAsMissing, z.string().optional()),
    SMTP_PORT: z.preprocess(emptyAsMissing, z.coerce.number().int().positive().default(587)),
    SMTP_SECURE: z.preprocess(emptyAsMissing, z.stringbool().default(false)),
    SMTP_USER: z.preprocess(emptyAsMissing, z.string().optional()),
    SMTP_PASSWORD: z.preprocess(emptyAsMissing, z.string().optional()),
  })
  .superRefine((value, ctx) => {
    if (value.EMAIL_DRIVER === "smtp" && !value.SMTP_HOST) {
      ctx.addIssue({
        code: "custom",
        path: ["SMTP_HOST"],
        message: "Obligatoria con EMAIL_DRIVER=smtp",
      })
    }
  })

export type Env = z.infer<typeof envSchema>

function loadEnv(): Env {
  const result = envSchema.safeParse(process.env)
  if (!result.success) {
    throw new Error(`Variables de entorno no válidas:\n${z.prettifyError(result.error)}`)
  }
  return result.data
}

export const env = loadEnv()
