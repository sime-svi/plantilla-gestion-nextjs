# ADR-001: Stack tecnológico

- Estado: Aceptada
- Fecha: 2026-11-04

## Contexto

La plantilla sirve para arrancar aplicaciones web internas: paneles de gestión para empresas, con decenas de usuarios, desarrollados por una o dos personas con ayuda de IA y desplegados con Docker en servidores propios.

## Decisión

| Pieza | Elección |
|---|---|
| Framework | Next.js 16 con App Router y React 19 |
| Lenguaje | TypeScript en modo estricto |
| Estilos e interfaz | Tailwind CSS 4 y shadcn/ui |
| Base de datos | PostgreSQL con Prisma 7 (adaptador `@prisma/adapter-pg`, cliente generado en `src/generated/prisma`, configuración en `prisma.config.ts`) |
| Validación | Zod 4, compartido entre formularios y servidor |
| Autenticación | Better Auth (ADR-003) |
| Formularios | React Hook Form con el resolver de Zod |
| Tests | Vitest y Playwright |
| Paquetes | pnpm |
| Entorno y despliegue | Docker: PostgreSQL en desarrollo y la aplicación en producción |

Versiones estables el día de la decisión: Next.js 16.4.5, React 19.3.1, Tailwind CSS 4.3.4, Zod 4.6.7, Prisma 7.10.1 y Better Auth 1.7.16. Las versiones exactas se fijan en la fase 2.

## Alternativas consideradas

- **Drizzle en lugar de Prisma**: más ligero y cercano a SQL. Se queda Prisma por su flujo de migraciones y porque su esquema sirve de documentación legible del modelo de datos.
- **Next.js 15**: ningún proyecto nuevo empieza en la versión mayor anterior.
- **Backend separado** (NestJS, FastAPI): duplica despliegues y contratos. Para paneles internos basta un monolito Next.js.
- **Otros frameworks React** (React Router, TanStack Start): el equipo domina Next.js y su ecosistema.

## Consecuencias

- Un solo lenguaje y un solo despliegue de punta a punta.
- Hay que seguir los cambios de cada versión mayor de Next.js; por ejemplo, en la 16 `middleware.ts` pasa a llamarse `proxy.ts`.
- En npm, la etiqueta `latest` de Prisma apunta a una versión candidata de la 8: se instala `prisma@7` de forma explícita.
- Pendiente de comprobar en la fase 2: compatibilidad de Next.js 16 con TypeScript 7 y ESLint 10, que ya son las `latest` en npm.
