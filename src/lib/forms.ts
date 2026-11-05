import type { FieldValues, Path, UseFormSetError } from "react-hook-form"
import type { FieldErrors } from "@/lib/errors"

/**
 * Pinta en cada campo del formulario los errores que devuelve el servidor (withAction). El
 * formulario ya valida con el mismo esquema antes de enviar, pero el servidor puede rechazar por
 * algo que el navegador no sabe, como un correo que ya existe. Devuelve si ha pintado alguno.
 */
export function setServerFieldErrors<Values extends FieldValues>(
  setError: UseFormSetError<Values>,
  fieldErrors: FieldErrors | undefined,
): boolean {
  if (!fieldErrors) return false
  let applied = false
  for (const [field, messages] of Object.entries(fieldErrors)) {
    const message = messages[0]
    if (!message || field === "_form") continue
    setError(field as Path<Values>, { type: "server", message })
    applied = true
  }
  return applied
}
