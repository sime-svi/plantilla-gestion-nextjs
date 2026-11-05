import { z } from "zod"

// Los campos opcionales aceptan texto (lo que se escribe en el formulario) o null (lo que se
// guarda): lo que se deja en blanco llega al servidor como null. Así el resultado de validar es
// también una entrada válida, y la acción puede volver a validar lo que el formulario ya validó.

const idSchema = z.uuid({ error: "Identificador no válido" })

const fields = {
  nombre: z
    .string()
    .trim()
    .min(1, { error: "Escribe el nombre" })
    .max(200, { error: "Como mucho 200 caracteres" }),
  notas: z
    .string()
    .trim()
    .max(2000, { error: "Como mucho 2000 caracteres" })
    .nullable()
    .transform((value) => value || null),
}

export const create{{Singular}}Schema = z.object(fields)

export const update{{Singular}}Schema = z.object({ id: idSchema, ...fields })

export const delete{{Singular}}Schema = z.object({ id: idSchema })

/** Lo que se escribe en el formulario (alta y edición), antes de validarlo. */
export type {{Singular}}FormValues = z.input<typeof create{{Singular}}Schema>
export type Create{{Singular}}Input = z.output<typeof create{{Singular}}Schema>
export type Update{{Singular}}Input = z.output<typeof update{{Singular}}Schema>
export type Delete{{Singular}}Input = z.output<typeof delete{{Singular}}Schema>
