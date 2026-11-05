import { describe, expect, it } from "vitest"
import { z } from "zod"
import {
  AppError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
  isAppError,
  validationErrorFromZod,
} from "@/lib/errors"

describe("errores de la aplicación", () => {
  it.each([
    [new UnauthorizedError(), "UNAUTHORIZED", 401],
    [new ForbiddenError(), "FORBIDDEN", 403],
    [new NotFoundError(), "NOT_FOUND", 404],
    [new ConflictError(), "CONFLICT", 409],
    [new ValidationError(), "VALIDATION", 422],
  ])("%s lleva su código y su estado HTTP", (error, code, status) => {
    expect(error).toBeInstanceOf(AppError)
    expect(error.code).toBe(code)
    expect(error.status).toBe(status)
  })

  it("trae un mensaje por defecto en castellano y admite uno propio", () => {
    expect(new ForbiddenError().message).toBe("No tienes permiso para hacer esto")
    expect(new ForbiddenError("Solo un administrador puede borrar usuarios").message).toBe(
      "Solo un administrador puede borrar usuarios",
    )
  })

  it("conserva el nombre de la clase, para que los logs digan qué falló", () => {
    expect(new NotFoundError().name).toBe("NotFoundError")
  })

  it("ValidationError guarda los errores de cada campo", () => {
    const error = new ValidationError(undefined, { email: ["El correo no es válido"] })
    expect(error.fieldErrors).toEqual({ email: ["El correo no es válido"] })
    expect(new ValidationError().fieldErrors).toEqual({})
  })

  it("conserva la causa original", () => {
    const cause = new Error("unique constraint failed")
    expect(new ConflictError(undefined, { cause }).cause).toBe(cause)
  })

  it("isAppError separa los errores esperados de los fallos inesperados", () => {
    expect(isAppError(new NotFoundError())).toBe(true)
    expect(isAppError(new Error("fallo inesperado"))).toBe(false)
    expect(isAppError("texto")).toBe(false)
  })
})

describe("validationErrorFromZod", () => {
  const schema = z
    .object({
      email: z.email({ error: "El correo no es válido" }),
      direccion: z.object({ codigoPostal: z.string().length(5, { error: "Cinco cifras" }) }),
      password: z.string(),
      repeat: z.string(),
    })
    .refine((value) => value.password === value.repeat, { error: "Las contraseñas no coinciden" })

  it("agrupa los mensajes por campo, con los campos anidados separados por puntos", () => {
    const result = schema.safeParse({
      email: "no-es-un-correo",
      direccion: { codigoPostal: "123" },
      password: "a",
      repeat: "a",
    })
    if (result.success) throw new Error("El esquema tenía que fallar")

    const error = validationErrorFromZod(result.error)
    expect(error).toBeInstanceOf(ValidationError)
    expect(error.fieldErrors).toEqual({
      email: ["El correo no es válido"],
      "direccion.codigoPostal": ["Cinco cifras"],
    })
  })

  it("los errores que no son de un campo van en _form", () => {
    const result = schema.safeParse({
      email: "ana@empresa.es",
      direccion: { codigoPostal: "08001" },
      password: "a",
      repeat: "b",
    })
    if (result.success) throw new Error("El esquema tenía que fallar")

    expect(validationErrorFromZod(result.error).fieldErrors).toEqual({
      _form: ["Las contraseñas no coinciden"],
    })
  })
})
