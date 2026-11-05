"use client"

import type { Control } from "react-hook-form"
import { TextareaField, TextField } from "@/components/shared/form-fields"
import { FieldGroup } from "@/components/ui/field"
import type {
  Create{{Singular}}Input,
  {{Singular}}FormValues,
} from "@/features/{{plural}}/domain/schemas"
import type { {{Singular}}Dto } from "@/features/{{plural}}/domain/types"

export const empty{{Singular}}Values: {{Singular}}FormValues = { nombre: "", notas: "" }

/** Los valores del formulario a partir de la ficha: lo que no tiene valor, en blanco. */
export function to{{Singular}}FormValues(item: {{Singular}}Dto): {{Singular}}FormValues {
  return { nombre: item.nombre, notas: item.notas ?? "" }
}

type {{Singular}}FieldsProps = {
  control: Control<{{Singular}}FormValues, unknown, Create{{Singular}}Input>
}

/** Los campos, iguales en el alta y en la edición. */
export function {{Singular}}Fields({ control }: {{Singular}}FieldsProps) {
  return (
    <FieldGroup>
      <TextField control={control} name="nombre" label="Nombre" autoComplete="off" />
      <TextareaField control={control} name="notas" label="Notas" />
    </FieldGroup>
  )
}
