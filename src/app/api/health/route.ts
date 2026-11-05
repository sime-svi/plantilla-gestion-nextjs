import { connection } from "next/server"
import { isDatabaseReachable } from "@/server/health"

// Sondeo de estado para Docker y la monitorización: 200 si la aplicación llega a la base de
// datos y 503 si no. No exige sesión, así que no devuelve ningún detalle interno.
export async function GET() {
  // Un sondeo de estado mide el momento de la petición: nunca puede salir del build ni de una caché.
  await connection()

  const database = await isDatabaseReachable()

  return Response.json(
    { status: database ? "ok" : "error", database: database ? "ok" : "unreachable" },
    { status: database ? 200 : 503 },
  )
}
