import { describe, expect, it } from "vitest"
import { pageRange, parseListParams, toPaginated } from "@/lib/pagination"

describe("parseListParams", () => {
  it("lee la búsqueda y la página de la URL", () => {
    expect(parseListParams({ q: "  ana  ", page: "3" })).toEqual({ q: "ana", page: 3 })
  })

  it("sin parámetros, primera página y sin búsqueda", () => {
    expect(parseListParams({})).toEqual({ q: undefined, page: 1 })
    expect(parseListParams(undefined)).toEqual({ q: undefined, page: 1 })
  })

  it("una búsqueda vacía cuenta como sin búsqueda", () => {
    expect(parseListParams({ q: "   " }).q).toBeUndefined()
  })

  it("con un parámetro repetido se queda con el primero", () => {
    expect(parseListParams({ q: ["ana", "luis"], page: ["2", "5"] })).toEqual({ q: "ana", page: 2 })
  })

  it("una página que no tiene sentido vuelve a la primera", () => {
    expect(parseListParams({ page: "abc" }).page).toBe(1)
    expect(parseListParams({ page: "0" }).page).toBe(1)
    expect(parseListParams({ page: "-4" }).page).toBe(1)
  })
})

describe("pageRange y toPaginated", () => {
  it("calcula el desplazamiento de cada página", () => {
    expect(pageRange(1)).toEqual({ skip: 0, take: 20 })
    expect(pageRange(3, 10)).toEqual({ skip: 20, take: 10 })
  })

  it("cuenta las páginas y nunca devuelve menos de una", () => {
    expect(toPaginated([], 0, 1).pageCount).toBe(1)
    expect(toPaginated([], 41, 1).pageCount).toBe(3)
  })
})
