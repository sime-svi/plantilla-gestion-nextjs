// Configuración de la CLI de Prisma 7. La CLI no lee .env por su cuenta, de ahí dotenv.
// La aplicación no usa este archivo: lee las variables desde src/server/env.ts.
import "dotenv/config"
import { defineConfig } from "prisma/config"

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    // react-server: con esa condición, "server-only" es un módulo vacío y el seed puede usar el
    // código de servidor de la aplicación fuera de Next.
    seed: "tsx --conditions=react-server prisma/seed.ts",
  },
  datasource: {
    // Sin el helper env() de Prisma, que lanza si falta la variable: `prisma generate` corre en
    // el postinstall y no necesita base de datos, así que un clon recién descargado y sin .env
    // tiene que poder instalarse. Los comandos que sí la necesitan avisan solos.
    url: process.env.DATABASE_URL,
  },
})
