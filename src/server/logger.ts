import "server-only"
import { env } from "@/server/env"

// Registro con la misma forma en todo el proyecto. En producción escribe una línea JSON por
// evento, que entiende cualquier recolector de logs; en desarrollo, texto legible. Si un proyecto
// necesita más (niveles configurables, envío a un servicio externo), se cambia aquí y solo aquí.

type Level = "info" | "warn" | "error"
type LogData = Record<string, unknown>

// JSON.stringify convierte un Error en {}: se sacan a mano los campos que sirven para depurar.
function serializeError(error: Error): LogData {
  return {
    name: error.name,
    message: error.message,
    // Código de Node o de la librería (ECONNREFUSED, ESOCKET...): a menudo dice más que el mensaje.
    code: "code" in error ? error.code : undefined,
    // Un AggregateError (no poder conectar ni por IPv6 ni por IPv4, por ejemplo) llega con el
    // mensaje vacío y guarda dentro los motivos.
    errors:
      error instanceof AggregateError
        ? error.errors.map((inner) => (inner instanceof Error ? inner.message : String(inner)))
        : undefined,
    stack: error.stack,
    cause: error.cause instanceof Error ? error.cause.message : error.cause,
  }
}

function write(level: Level, event: string, data?: LogData): void {
  const print = level === "info" ? console.info : level === "warn" ? console.warn : console.error

  if (env.NODE_ENV !== "production") {
    if (data) print(`[${level}] ${event}`, data)
    else print(`[${level}] ${event}`)
    return
  }

  const fields = Object.fromEntries(
    Object.entries(data ?? {}).map(([key, value]) => [
      key,
      value instanceof Error ? serializeError(value) : value,
    ]),
  )
  print(JSON.stringify({ time: new Date().toISOString(), level, event, ...fields }))
}

export const logger = {
  info: (event: string, data?: LogData) => write("info", event, data),
  warn: (event: string, data?: LogData) => write("warn", event, data),
  error: (event: string, data?: LogData) => write("error", event, data),
}
