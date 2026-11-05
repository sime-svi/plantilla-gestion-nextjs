# ADR-004: Lecturas con Server Components, escrituras con Server Actions

- Estado: Aceptada
- Fecha: 2026-11-04

## Contexto

Con una API propia y React Query, cada operación necesita su ruta en el servidor, su hook en el cliente y acordarse de invalidar las listas afectadas: una aplicación mediana acaba con un centenar de rutas y decenas de hooks. Next.js 16 permite leer en el servidor sin HTTP (Server Components) y escribir llamando a funciones del servidor (Server Actions).

## Decisión

- **Lecturas**: las páginas, que son Server Components, llaman directamente a `features/*/server/queries.ts`, sin HTTP de por medio. Las queries comprueban el permiso y devuelven DTOs.
- **Escrituras**: Server Actions en `features/*/server/actions.ts`, todas envueltas en `withAction`, que:
  1. comprueba la sesión;
  2. valida la entrada con el esquema Zod del módulo;
  3. llama al service;
  4. convierte los errores en un resultado `{ ok: true, data }` o `{ ok: false, error }`, sin lanzar nunca hacia la interfaz.

  Después, la acción revalida las páginas afectadas (`revalidatePath` o `revalidateTag`).
- **Route handlers** (`src/app/api/`), envueltos en `withApi`, solo para:
  - llamadas externas: webhooks, tareas programadas e integraciones;
  - lecturas interactivas desde el cliente (buscar mientras se escribe, refresco periódico), con TanStack Query;
  - descargas de archivos.
- **Formularios**: React Hook Form con el mismo esquema Zod que valida el servidor.

## Alternativas consideradas

- **API y React Query para todo**: conocido, pero con dos o tres piezas por operación e invalidación manual de cachés.
- **next-safe-action** en lugar de un `withAction` propio: buena librería, pero el envoltorio propio es corto, comparte el formato de errores con `withApi` y evita una dependencia. Se reconsidera si el envoltorio crece.
- **tRPC**: añade una capa de API tipada que, en una aplicación Next.js única, ya cubren las Server Actions.

## Consecuencias

- Una pieza por operación en lugar de dos o tres, con tipos de punta a punta.
- Next.js refresca los datos tras guardar; no hay listas que invalidar a mano.
- Las Server Actions son endpoints públicos: la sesión y el permiso se comprueban dentro de cada una, y `withAction` lo garantiza.
- Las Server Actions se ejecutan de una en una por cliente: no sirven para lecturas frecuentes, que van por route handler.
