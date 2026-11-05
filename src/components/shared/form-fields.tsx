"use client"

import { type Control, Controller, type FieldPath, type FieldValues } from "react-hook-form"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

// Campos de formulario conectados a React Hook Form: etiqueta, control, ayuda y error, siempre
// igual en toda la aplicación. Los mensajes de error salen del esquema Zod del módulo.

type BaseFieldProps<Values extends FieldValues, Context, Transformed> = {
  control: Control<Values, Context, Transformed>
  name: FieldPath<Values>
  label: string
  description?: string
}

type TextFieldProps<Values extends FieldValues, Context, Transformed> = BaseFieldProps<
  Values,
  Context,
  Transformed
> & {
  type?: "text" | "email" | "password" | "tel"
  autoComplete?: string
  placeholder?: string
}

export function TextField<Values extends FieldValues, Context, Transformed>({
  control,
  name,
  label,
  description,
  type = "text",
  autoComplete,
  placeholder,
}: TextFieldProps<Values, Context, Transformed>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          <Input
            {...field}
            value={field.value ?? ""}
            id={field.name}
            type={type}
            autoComplete={autoComplete}
            placeholder={placeholder}
            aria-invalid={fieldState.invalid}
          />
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  )
}

export function TextareaField<Values extends FieldValues, Context, Transformed>({
  control,
  name,
  label,
  description,
  placeholder,
}: BaseFieldProps<Values, Context, Transformed> & { placeholder?: string }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          <Textarea
            {...field}
            value={field.value ?? ""}
            id={field.name}
            placeholder={placeholder}
            aria-invalid={fieldState.invalid}
          />
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  )
}

export type SelectOption = { value: string; label: string }

export function SelectField<Values extends FieldValues, Context, Transformed>({
  control,
  name,
  label,
  description,
  options,
  placeholder,
}: BaseFieldProps<Values, Context, Transformed> & {
  options: SelectOption[]
  placeholder?: string
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          <Select
            items={options}
            value={field.value ?? null}
            onValueChange={(value) => field.onChange(value)}
          >
            <SelectTrigger
              id={field.name}
              aria-invalid={fieldState.invalid}
              onBlur={field.onBlur}
              className="w-full"
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  )
}
