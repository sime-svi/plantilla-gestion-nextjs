import { describe, expect, it } from "vitest"
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils/format"

// Intl separa la cifra del símbolo del euro con un espacio que no se parte de línea.
const NBSP = " "

describe("formatDate", () => {
  it("escribe la fecha como dd/mm/aaaa", () => {
    expect(formatDate(new Date("2026-03-09T10:00:00Z"))).toBe("09/03/2026")
  })

  it("usa la hora de Madrid aunque el servidor esté en UTC", () => {
    // 23:30 UTC del 4 de noviembre son las 00:30 del día 5 en Madrid (UTC+1 en invierno).
    expect(formatDate(new Date("2026-11-04T23:30:00Z"))).toBe("05/11/2026")
  })

  it("tiene en cuenta el horario de verano", () => {
    // 22:30 UTC del 31 de julio son las 00:30 del 1 de agosto en Madrid (UTC+2 en verano).
    expect(formatDate(new Date("2026-07-31T22:30:00Z"))).toBe("01/08/2026")
  })
})

describe("formatDateTime", () => {
  it("añade la hora de Madrid", () => {
    expect(formatDateTime(new Date("2026-11-04T23:30:00Z"))).toBe("05/11/2026, 00:30")
  })
})

describe("formatCurrency", () => {
  it("separa los miles con punto y los decimales con coma, con el euro al final", () => {
    expect(formatCurrency(12345.5)).toBe(`12.345,50${NBSP}€`)
  })

  it("separa también los miles en importes de cuatro cifras", () => {
    expect(formatCurrency(1234.5)).toBe(`1.234,50${NBSP}€`)
  })

  it("muestra siempre dos decimales", () => {
    expect(formatCurrency(0)).toBe(`0,00${NBSP}€`)
    expect(formatCurrency(-12.3)).toBe(`-12,30${NBSP}€`)
  })
})
