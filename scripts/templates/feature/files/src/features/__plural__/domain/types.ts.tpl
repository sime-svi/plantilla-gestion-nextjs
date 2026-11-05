/** Una fila del listado: solo lo que se ve en la tabla. */
export type {{Singular}}ListItemDto = {
  id: string
  nombre: string
}

/** La ficha completa. */
export type {{Singular}}Dto = {{Singular}}ListItemDto & {
  notas: string | null
  createdAt: Date
  updatedAt: Date
}
