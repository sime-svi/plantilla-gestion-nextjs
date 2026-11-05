// La aplicación se usa en España. Las fechas se muestran siempre en hora de Madrid aunque el
// servidor trabaje en UTC, como es habitual en Docker: sin fijar la zona, algo guardado a las
// 23:30 UTC aparecería con el día anterior o el siguiente según dónde se formatee.
const LOCALE = "es-ES"
const TIME_ZONE = "Europe/Madrid"

const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: TIME_ZONE,
})

const dateTimeFormat = new Intl.DateTimeFormat(LOCALE, {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: TIME_ZONE,
})

// La norma de es-ES no separa los miles en números de cuatro cifras ("1234,50 €"); en importes
// de gestión se lee mejor siempre separado ("1.234,50 €").
const currencyFormat = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: "EUR",
  useGrouping: "always",
})

/** Fecha corta: 05/11/2026. */
export function formatDate(date: Date): string {
  return dateFormat.format(date)
}

/** Fecha con hora: 05/11/2026, 00:30. */
export function formatDateTime(date: Date): string {
  return dateTimeFormat.format(date)
}

/** Importe en euros: 1.234,50 €. */
export function formatCurrency(amount: number): string {
  return currencyFormat.format(amount)
}
