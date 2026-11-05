# Arquitectura

> Última revisión: 2026-11-04 (fase 5). Las decisiones de fondo están en `docs/decisiones/` (ADR-002 a ADR-005, ADR-008 y ADR-009).

La aplicación es un **monolito modular organizado en vertical slices**:

- **Monolito**: una sola aplicación Next.js que se despliega de una vez.
- **Modular**: dividida en módulos de negocio independientes, con fronteras que comprueba una herramienta.
- **Vertical slices**: cada módulo contiene todas sus capas, de la pantalla a la base de datos. Para trabajar en "clientes" se abre una carpeta, no siete.

## Mapa de carpetas

```
src/
├── app/                        rutas y composición (Next)
│   ├── (auth)/login/           pantalla de acceso, sin menú
│   ├── (app)/                  zona con sesión: layout con sidebar
│   │   ├── usuarios/           gestión de usuarios (administración)
│   │   └── cuenta/             Mi cuenta: datos propios y cambio de contraseña
│   ├── api/                    route handlers: auth, health, webhooks, cron
│   ├── layout.tsx              html, fuentes y providers
│   └── globals.css             Tailwind 4 y tokens del tema
├── features/                   módulos de negocio
│   ├── auth/                   entrar, salir y cambiar la propia contraseña
│   └── users/                  gestión de usuarios (módulo de referencia)
├── components/                 interfaz sin dominio
│   ├── ui/                     primitivas de shadcn/ui (sobre Base UI)
│   ├── layout/                 menú lateral, cabecera y esqueletos de la estructura
│   ├── shared/                 cabecera de página, estado vacío, campos de formulario, buscador,
│   │                           paginación y lista de datos de una ficha
│   └── providers.tsx           tema y tooltips para toda la aplicación
├── server/                     infraestructura, solo servidor
│   ├── db/                     cliente Prisma (singleton) y ayudas para sus errores
│   ├── auth/                   Better Auth, sesión (requireUser...) y cuentas (contraseñas)
│   ├── integrations/email/     puerto del correo y sus adaptadores (consola y SMTP)
│   ├── with-action.ts          envoltorio común de las Server Actions
│   ├── with-api.ts             envoltorio común de los route handlers
│   ├── env.ts                  variables de entorno validadas
│   ├── health.ts               comprobación de la base de datos para /api/health
│   └── logger.ts
├── lib/                        utilidades puras, sin dependencias de servidor
│   ├── auth-client.ts          cliente de Better Auth para el navegador
│   ├── current-user.ts         tipo CurrentUser y ayudas de rol
│   ├── errors.ts               AppError y familia
│   ├── forms.ts                errores de campo del servidor en el formulario
│   ├── pagination.ts           parámetros de los listados y paginación
│   ├── password.ts             reglas de las contraseñas
│   ├── public-paths.ts         rutas que no exigen sesión
│   └── utils/                  formatos de fecha y moneda, redirecciones seguras
├── hooks/                      hooks genéricos de cliente
├── config/                     navegación y datos del sitio
├── generated/prisma/           cliente Prisma generado (fuera de git)
└── proxy.ts                    filtro rápido de sesión (antes middleware.ts)
```

Fuera de `src/` están `prisma/` (esquema, migraciones y seed), `docs/`, `scripts/` (administración, seed y el generador de módulos, con sus plantillas en `scripts/templates/feature/`), `tests/` (utilidades de los tests de integración y las pruebas de extremo a extremo) `.claude/` (permisos de Claude Code y su hook de formato) y el despliegue (`Dockerfile`, `docker-entrypoint.sh` y `docker-compose.portainer.yml`; guía en `docs/despliegue.md`).

## Anatomía de un módulo

Los ejemplos de esta sección y de la siguiente usan un módulo imaginario de clientes. Los módulos reales de la plantilla son `auth` y `users`, y `pnpm gen:feature` crea los nuevos con esta forma.

```
features/clientes/
├── domain/                 núcleo puro: ni base de datos, ni Next, ni React
│   ├── schemas.ts          esquemas Zod de entrada (formulario y servidor)
│   ├── types.ts            DTOs y tipos del dominio
│   ├── permissions.ts      quién puede qué
│   └── rules.ts            reglas de negocio: estados, transiciones, cálculos
├── server/                 solo servidor
│   ├── queries.ts          lecturas: permiso + Prisma → DTO
│   ├── service.ts          escrituras y casos de uso: permiso + reglas + Prisma
│   └── actions.ts          Server Actions: adaptador fino hacia el service
└── components/             interfaz del módulo
```

| Archivo | Responsabilidad | Lo que no hace |
|---|---|---|
| `domain/schemas.ts` | Define y valida las entradas. El mismo esquema sirve al formulario y al servidor | Acceder a datos |
| `domain/types.ts` | DTOs: la forma exacta de los datos que salen hacia la interfaz | Depender de tipos de Prisma |
| `domain/permissions.ts` | Funciones puras `canX(user, recurso)`. La interfaz las usa para ocultar acciones y el servidor, para exigirlas | Consultar la base de datos |
| `domain/rules.ts` | Reglas de negocio puras, como "un viaje no se confirma sin fechas" | Tener efectos secundarios |
| `server/queries.ts` | Lo que las páginas necesitan pintar: comprueba el permiso, consulta solo los campos necesarios y devuelve DTOs | Escribir |
| `server/service.ts` | Lo que el negocio hace (`createCliente`, `archiveCliente`): permiso, reglas, transacciones e integraciones | Saber de HTTP, de cookies o de Next |
| `server/actions.ts` | Adaptador entre la interfaz y el service: sesión, validación y revalidación de la página | Contener lógica de negocio |
| `components/` | Interfaz del módulo, con componentes de servidor y de cliente | Importar Prisma o `src/server/` |

Además:

- `queries` y `service` reciben el usuario como primer argumento: `listClientes(user, filtros)`. No se pueden llamar sin pasar antes por la autenticación, y en los tests se les pasa un usuario de prueba. Las tareas programadas y los scripts usan un usuario de sistema.
- Un módulo crece por dentro sin cambiar de forma: si `service.ts` se hace grande, se divide en más archivos dentro de `server/`.
- Si varios módulos usan un mismo concepto, ese concepto es un módulo propio (por ejemplo, `features/etiquetas/`), no código repartido.
- **Un módulo usa los datos de otro a través de su `server/`**, no leyendo sus tablas: si un módulo de tareas necesita la lista de usuarios para asignarlas, `users` le ofrece una función que se la da. Esas funciones para otros módulos no reciben usuario ni comprueban permisos: las llama el servidor de otro módulo, que ya ha decidido si quien pide puede hacerlo.

## Reglas de dependencia

```mermaid
flowchart TD
  app["app/ · rutas"] --> features["features/ · módulos"]
  app --> components["components/ · interfaz compartida"]
  app --> server["server/ · infraestructura"]
  features --> components
  features --> server
  features --> lib["lib/ · utilidades puras"]
  components --> lib
  server --> lib
```

1. **Las dependencias van hacia abajo**: `app → features → components, server → lib`. Nunca al revés: `lib/` no conoce a nadie y `server/` no conoce los módulos.
2. **`domain/` es puro**: solo importa de `lib/` y de Zod. Por eso se prueba en milisegundos y vale igual en el navegador y en el servidor.
3. **Prisma solo en `features/*/server/` y `src/server/`**. Las páginas y los componentes nunca lo importan.
4. **Entre módulos, nunca hacia arriba y sin ciclos**: el dominio de un módulo puede usar el dominio de otro; el servidor, el servidor o el dominio de otro; los componentes, los componentes o el dominio de otro. Los componentes solo llaman a las Server Actions y queries de su propio módulo. Si dos módulos se necesitan mutuamente, son uno solo, o lo que comparten debe ser un tercero.
5. **Lo de servidor no llega al navegador**: todo archivo de una carpeta `server/` empieza por `import "server-only"`, y si un componente de cliente lo importa por error, el build falla. Las Server Actions empiezan por `"use server"` y son lo único de `server/` que puede llamar la interfaz de cliente.
6. **Sin archivos barril**: no hay `index.ts` que reexporten. Mezclan código de servidor y de cliente y engordan el bundle; siempre se importa del archivo concreto.

Todas se comprueban solas, en el editor y con `pnpm lint` (`eslint.config.mjs`):

- Reglas 1 a 4: `eslint-plugin-boundaries`, con un mensaje en castellano que dice qué capa no puede depender de cuál.
- Regla 5: una regla propia, `local/server-only`, que exige la primera línea en las carpetas `server/`; y el build, que falla si un componente de cliente importa algo marcado con `server-only`.
- Regla 6: `no-restricted-syntax` prohíbe las reexportaciones.
- Los ciclos entre archivos los detecta `import/no-cycle`.

Si una importación no está permitida, se cambia el diseño, no la regla.

## Flujos

### Lectura

La página compone: obtiene el usuario, pide los datos y los pasa a los componentes.

```tsx
// src/app/(app)/clientes/page.tsx
import { requireUser } from "@/server/auth/session"
import { listClientes } from "@/features/clientes/server/queries"
import { canCreateCliente } from "@/features/clientes/domain/permissions"
import { ClientesTable } from "@/features/clientes/components/clientes-table"
import { NewClienteButton } from "@/features/clientes/components/new-cliente-button"
import { PageHeader } from "@/components/shared/page-header"

export default async function ClientesPage({ searchParams }: PageProps<"/clientes">) {
  const user = await requireUser()
  const clientes = await listClientes(user, await searchParams)

  return (
    <>
      <PageHeader title="Clientes" actions={canCreateCliente(user) && <NewClienteButton />} />
      <ClientesTable data={clientes} />
    </>
  )
}
```

- `listClientes` valida los filtros con Zod, comprueba el permiso y devuelve DTOs.
- Con Cache Components (ADR-009), lo que lee la sesión tiene que estar dentro de una zona de carga: un `<Suspense>` o el `loading.tsx` de la ruta. Si no, el build falla. Por eso cada ruta de `(app)` tiene su `loading.tsx`, y lo que no depende del usuario se sirve al instante.
- El layout de `(app)` no lee la sesión: si lo hiciera, toda la zona esperaría a la petición. Las partes del layout que dependen del usuario (su menú, las opciones según su rol) son componentes dentro de `<Suspense>`. Además, con la navegación parcial de Next el layout no se vuelve a ejecutar al cambiar de página, así que nunca sirve como barrera.
- `requireUser()` lee la sesión una vez por petición y la reutiliza.

### Listados

Los listados (`/usuarios` es la referencia) guardan la búsqueda y la página en la dirección: `?q=ana&page=2`. Así se pueden compartir, recargar o volver atrás sin perder dónde se estaba.

```
page.tsx            requireUser() → listX(user, await searchParams) → tabla o EmptyState
  └── queries.ts    parseListParams(searchParams): q y page; un valor que no sirve usa el de por defecto
                    permiso → prisma.$transaction([findMany con pageRange(page), count])
                    → toPaginated(items, total, page): { items, total, page, pageCount }
```

- **Orden estable**: siempre se ordena por un campo y, después, por `id` (`[{ name: "asc" }, { id: "asc" }]`). Si dos filas empatan, no saltan de una página a otra.
- **`SearchInput`** (`src/components/shared/`): actualiza `?q=` 300 ms después de dejar de escribir y vuelve a la página 1. Lee la dirección en el navegador, así que va dentro de un `<Suspense>`.
- **`PaginationNav`**: enlaces "Anterior" y "Siguiente" que conservan la búsqueda; con una sola página no se pinta.
- **Tildes**: la búsqueda (`contains` con `mode: "insensitive"`) no distingue mayúsculas, pero sí tildes: "perez" no encuentra "Pérez". Si un proyecto lo necesita, PostgreSQL lo resuelve con la extensión `unaccent`.
- **Tablas**: la de shadcn/ui, dentro de una caja `overflow-hidden rounded-xl border`. Sin el `overflow-hidden`, en el móvil la tabla ensancha la página entera en lugar de desplazarse dentro de su caja.

### Escritura

```
ClienteFormDialog                componente de cliente: React Hook Form + el esquema de domain/
  → createClienteAction(input)   server/actions.ts, envuelta en withAction:
                                 sesión → validación Zod → service → revalidatePath
      → createCliente(user, data)    server/service.ts: permiso + reglas + Prisma
  ← { ok: true, data } | { ok: false, error }    → aviso en pantalla (toast)
```

```ts
// src/features/clientes/server/actions.ts
"use server"

import { revalidatePath } from "next/cache"
import { withAction } from "@/server/with-action"
import { createClienteSchema } from "@/features/clientes/domain/schemas"
import { createCliente } from "@/features/clientes/server/service"

export const createClienteAction = withAction(createClienteSchema, async (input, user) => {
  const cliente = await createCliente(user, input)
  revalidatePath("/clientes")
  return cliente
})
```

Las Server Actions son endpoints públicos aunque parezcan funciones internas: cualquiera puede invocarlas. Por eso `withAction` comprueba la sesión en cada llamada, sin confiar en el proxy ni en el layout.

Los formularios siguen siempre el mismo patrón (`create-user-dialog.tsx` es la referencia):

- **React Hook Form con el esquema de `domain/`** (`zodResolver`): el navegador valida con las mismas reglas que el servidor. Si el esquema transforma lo escrito (quita espacios, pasa a minúsculas), el formulario se tipa con los dos lados: `useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>`.
- **Campos de `src/components/shared/form-fields.tsx`**: `TextField`, `TextareaField` y `SelectField` ya traen la etiqueta, la ayuda y el mensaje de error con su accesibilidad.
- **Respuesta de la acción**: si va bien, `toast.success`, se vacía el formulario y se cierra el diálogo. Si el servidor devuelve errores de campo, `setServerFieldErrors` (`src/lib/forms.ts`) los pinta bajo cada campo; si no, `toast.error` con el mensaje.
- **`method="post"` en todo `<form>`**: hasta que carga el JavaScript, un formulario es HTML corriente, y sin método se envía por GET, con los datos en la dirección. Con una conexión lenta, la contraseña acabaría en el historial y en los registros de los servidores. Lo comprueba una prueba de extremo a extremo.
- **Lo que solo sabe la base de datos**, como un correo repetido, se devuelve como `ValidationError` de ese campo. El service lo comprueba antes y, por si dos altas llegan a la vez, también traduce el error de restricción única de Prisma (`isUniqueConstraintError`, en `src/server/db/errors.ts`).

### Lecturas interactivas desde el cliente

Para buscar mientras se escribe o refrescar datos cada cierto tiempo se usa un route handler `GET` (por ejemplo, `/api/clientes/search`) envuelto en `withApi`, que llama a `queries`, y TanStack Query en el componente. Las Server Actions no sirven aquí: se ejecutan de una en una y están pensadas para escribir.

### Llamadas externas

Los webhooks de terceros, las tareas programadas y las integraciones entran por un route handler de `src/app/api/`, envuelto en `withApi` y autenticado con un secreto o una firma. Llaman al `service` con el usuario de sistema.

### Integraciones: puertos y adaptadores

Cada sistema externo se usa a través de un puerto: una interfaz con, al menos, una implementación real y otra local.

```
src/server/integrations/email/
├── port.ts             interfaz EmailSender
├── console.ts          implementación local: escribe el correo en la consola
├── smtp.ts             implementación real
└── client.ts           elige la implementación según las variables de entorno
```

- En desarrollo y en los tests se usa la implementación local por defecto. La real se activa de forma explícita con variables de entorno.
- Las protecciones propias de cada integración (carpetas acotadas, modo de prueba, límites de envío) viven en su adaptador real, no repartidas por los services.
- La base de datos no va detrás de un puerto: Prisma ya es una abstracción y PostgreSQL no se va a cambiar (ADR-005).

#### El correo

Los módulos envían con `emailSender.send({ to, subject, text })` (`src/server/integrations/email/client.ts`), sin saber cómo sale.

| `EMAIL_DRIVER` | Qué hace |
|---|---|
| `console` (por defecto) | No envía: escribe el correo en el registro del servidor. En producción solo anota que no se ha enviado, sin el contenido |
| `smtp` | Envía por SMTP con `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER` y `SMTP_PASSWORD` (`.env.example`). Sirve para cualquier proveedor |

- **Buzón de pruebas**: `pnpm mail:up` levanta Mailpit, que recoge los correos sin dejarlos salir y los enseña en http://localhost:8025. La aplicación lo usa con `EMAIL_DRIVER=smtp`, `SMTP_HOST=localhost` y `SMTP_PORT=1025`. No arranca con `pnpm db:up`: solo cuando se quiere ver un correo como lo verá quien lo recibe.
- **Un correo que falla no debe deshacer lo guardado**: el aviso se envía después de guardar y, si falla, se deja en el registro (`logger.error`) en lugar de devolver un error.
- **La acción espera al correo**: con un servidor SMTP normal son milisegundos, y el adaptador corta a los 10 segundos si el servidor no responde. Si un proyecto envía muchos correos o depende de un servidor lento, se pasan a una cola.
- **En los tests** nunca se envía nada: `vi.spyOn(emailSender, "send")` guarda lo que se habría enviado para comprobar a quién y qué.

### Autenticación

```
Petición → proxy.ts: ¿hay cookie de sesión?
             no → /login (o 401 si es /api)
             sí → página, acción o route handler
                    → requireUser() / withAction / withApi:
                      Better Auth valida la sesión contra la base de datos
                      → CurrentUser { id, name, email, role }
                    → queries / service: permisos de domain/permissions.ts
```

- `proxy.ts` funciona con una lista de rutas públicas (`src/lib/public-paths.ts`: `/login`, `/api/auth`, `/api/health`). Todo lo demás exige sesión, así que una ruta nueva nace protegida. Sin cookie, una página manda al login guardando a dónde se iba (`callbackUrl`) y una ruta de `/api` responde 401.
- Las sesiones viven en la base de datos: desactivar a un usuario corta su acceso en su siguiente petición.
- No hay registro público. El administrador da de alta a los usuarios y el primero lo crea `pnpm admin:create` a partir de `ADMIN_EMAIL` y `ADMIN_PASSWORD`.
- Microsoft Entra ID no viene incluido: las pautas para el proyecto que lo necesite están en ADR-003.

| Pieza | Archivo |
|---|---|
| Configuración de Better Auth | `src/server/auth/auth.ts` |
| `getCurrentUser()`, `requireUser()`, `requireAdmin()` | `src/server/auth/session.ts` |
| Rutas de Better Auth | `src/app/api/auth/[...all]/route.ts` |
| Cliente para el navegador (entrar, salir y cambiar la contraseña) | `src/lib/auth-client.ts` |
| Formulario de entrada, botón de salir y cambio de contraseña | `src/features/auth/components/` |
| Altas con contraseña, cambio de contraseña por un administrador y cierre de sesiones | `src/server/auth/accounts.ts` |
| Gestión de usuarios (alta, edición, desactivar, contraseña) | `src/features/users/` y `/usuarios` |

Además:

- **Entrar y salir** van por el cliente de Better Auth contra `/api/auth`, que aplica el límite de intentos, y terminan con una recarga completa de la página: tras un cambio de sesión no debe quedar nada de la anterior en memoria.
- **La vuelta tras el login** (`callbackUrl`) pasa siempre por `safeRedirectPath`, que solo acepta rutas internas. Así un enlace preparado no puede mandar al usuario a otra web.
- **Una página solo de administración** empieza con `requireAdmin()`: a quien no es administrador le responde 404, sin revelar que existe.
- **Gestión de usuarios**: solo los administradores. Un administrador no puede quitarse su propio rol, desactivarse ni cambiarse la contraseña desde ahí, para que nunca se quede fuera por error; su contraseña la cambia en Mi cuenta. Desactivar y cambiar la contraseña de otro cierran sus sesiones al momento.
- **Mi cuenta** (`/cuenta`): cada persona ve sus datos y cambia su contraseña a través de Better Auth, que comprueba la actual, aplica el límite de intentos y cierra sus demás sesiones.
- **Usuarios de prueba** (`pnpm db:seed`, solo en desarrollo): `admin@plantilla.local` y `usuario@plantilla.local`, con la contraseña `plantilla-dev`.

## Caché

Cache Components está activado (ADR-009):

- **Nada se cachea por defecto**: todo se calcula en cada petición salvo lo que se marca con `"use cache"`.
- **Se cachea a propósito** lo que es caro y cambia poco: una función con `"use cache"`, una duración (`cacheLife`) y una etiqueta (`cacheTag`) para poder invalidarla.
- **Después de escribir**, la acción invalida lo afectado: `updateTag` para lo cacheado y `revalidatePath` para la página.
- **Una función cacheada que recibe un identificador nunca se exporta**: la exportada comprueba el usuario y llama a la privada. Así nadie puede pedir los datos de otro pasando otro identificador.
- **Ni secretos ni datos personales** en los argumentos ni en las etiquetas de una función cacheada: forman su clave y se guardan en texto plano.
- **Un sondeo de estado o cualquier respuesta que deba calcularse siempre** en el momento empieza con `await connection()` (como `src/app/api/health/route.ts`).
- **Next conserva las pantallas visitadas con su estado** (React Activity): al volver atrás, un formulario o un diálogo siguen como se dejaron. Cuando no conviene (un formulario que debe empezar vacío, un mensaje que ya no aplica), se resuelve como indica la guía "Preserving UI state" de `node_modules/next/dist/docs/`. Tras entrar o salir se recarga la página entera.

## Interfaz

La zona con sesión usa el menú lateral de shadcn/ui, sobre Base UI:

```
src/app/(app)/layout.tsx           compone la estructura y no lee la sesión
├── AppSidebar                     components/layout
│   ├── navegación                 <Suspense> → SidebarNavigation → NavMain, según el rol
│   └── menú de usuario            <Suspense> → UserMenu (features/auth): tema y salir
└── SidebarInset
    ├── AppHeader                  botón del menú lateral
    └── #contenido                 la página
```

- **Nombre de la aplicación**: `src/config/site.ts`. Aparece en el menú, en el login y en el título de la pestaña.
- **Menú lateral**: `src/config/navigation.ts`. Cada módulo añade su entrada, y `adminOnly` la esconde a quien no es administrador. Esconderla no protege la página: eso lo hace `requireAdmin()`. Los enlaces son rutas tipadas, así que uno roto no compila.
- **Colores**: los tokens de `src/app/globals.css` (`--primary`, `--background`...), en claro y en oscuro. La marca de un proyecto se cambia ahí, porque los componentes no llevan colores fijos. El tema (claro, oscuro o como el sistema) lo elige cada persona en su menú.
- **Componentes de página**: `PageHeader` (título, descripción y acciones) y `EmptyState` (lista vacía, error, 404), en `src/components/shared/`.
- **Estados**: cada zona tiene su `loading.tsx` (esqueleto), su `error.tsx` (con `retry()` y el código del error) y su `not-found.tsx`. `global-error.tsx` es el último recurso, cuando falla el layout raíz.
- **Avisos tras una acción**: `toast` de sonner. El `<Toaster />` ya está en el layout raíz.
- **Menú plegado**: shadcn/ui guarda la preferencia en una cookie. `AppSidebarProvider` la lee en el navegador, porque leerla en el layout rompería la carga instantánea.
- **Componentes nuevos de shadcn/ui**: `yes n | pnpm dlx shadcn@4.23.0 add <componente> --yes`. El `yes n` contesta "no" cuando pregunta si sobrescribe los que ya hay. Después:
  - traducir sus textos de accesibilidad (`sr-only`, `aria-label`, `title`);
  - no usar los esqueletos con anchos aleatorios, que el servidor y el navegador pintarían distinto;
  - pasar `pnpm check`. El `use-mobile` que genera, por ejemplo, rompía una regla de React y se reescribió.

## Errores

- `src/lib/errors.ts` define `AppError` y sus variantes: `UnauthorizedError` (401), `ForbiddenError` (403), `NotFoundError` (404), `ConflictError` (409) y `ValidationError` (422). Cada una lleva un código y un mensaje en castellano pensado para el usuario.
- Los services y las queries lanzan esos errores. `withAction` los convierte en `{ ok: false, error }` y `withApi`, en una respuesta JSON con su código HTTP.
- Un error inesperado nunca enseña detalles internos: el usuario ve un mensaje genérico con un código de seguimiento, y el detalle queda en el log.
- Cada zona de la aplicación tiene sus `error.tsx`, `loading.tsx` y `not-found.tsx`.

## Tests

| Capa | Tipo de test | Archivo | Comando |
|---|---|---|---|
| `domain/`, `lib/` y `scripts/` | Unitario: sin base de datos, milisegundos | `*.test.ts` | `pnpm test:unit` |
| `server/` (queries y service) | Integración: contra un PostgreSQL real | `*.int.test.ts` | `pnpm test:int` |
| Recorridos críticos | De extremo a extremo: un navegador de verdad con Playwright | `tests/e2e/*.spec.ts` | `pnpm test:e2e` |

`pnpm test` (y `pnpm check`) ejecuta los dos primeros, así que necesita la base de datos levantada (`pnpm db:up`). Las de extremo a extremo van aparte, porque tardan más y abren un navegador.

- **Junto al archivo que prueban**: `permissions.test.ts` al lado de `permissions.ts`, `service.int.test.ts` al lado de `service.ts`.
- **Base de datos de pruebas**: la de desarrollo con `_test` al final del nombre, en el mismo PostgreSQL. Antes de cada ejecución se crea si no existe y se le aplican las migraciones; antes de cada test se vacían todas sus tablas. Solo se vacía una base cuyo nombre acaba en `_test`, comprobado dos veces.
- **Si se edita una migración ya aplicada**, las migraciones dejan de cuadrar y la preparación falla. Se borra la base de pruebas y se recrea sola: `docker compose exec db sh -c 'dropdb -U "$POSTGRES_USER" "${POSTGRES_DB}_test"'`.
- **Datos de prueba** con las fábricas de `tests/integration/factories.ts` (`createTestUser({ role: "admin" })`), importadas como `@tests/integration/factories`.
- **Un usuario como primer argumento**: los tests de integración llaman al service o a la query con el usuario que crea la fábrica, igual que lo haría una acción.
- Vitest sustituye `server-only` por un módulo vacío (`tests/stubs/server-only.ts`) para poder probar el código de servidor.

Las pruebas de extremo a extremo (`playwright.config.ts`):

- **Su propia base de datos**, `<nombre>_e2e`: antes de cada ejecución se crea si no existe, recibe las migraciones, se vacía y se llena con los usuarios de `prisma/seed.ts` (`tests/e2e/global-setup.ts`).
- **La aplicación arranca sola** con `next dev` en el puerto 3200. No con el build de producción: allí Better Auth limita los intentos de entrada a 3 cada 10 segundos, y las pruebas entran varias veces seguidas. El build lo comprueba `pnpm build`.
- **Pocas y de recorridos completos**: entrar y salir, la protección de las páginas, quién ve la administración, dar de alta un usuario que luego entra y que la lista quepa en el móvil. Lo demás se prueba más rápido y mejor con tests unitarios y de integración.
- **Ayudas** en `tests/e2e/helpers.ts` (`signIn`, `signOut` y los usuarios de prueba). Si una falla, deja una grabación paso a paso en `test-results/` (`pnpm exec playwright show-trace <archivo>`).
- La primera vez en cada máquina hay que descargar el navegador: `pnpm exec playwright install chromium`.

## Crear un módulo nuevo

`pnpm gen:feature <plural> <singular>` crea el esqueleto completo de un módulo que ya funciona: listado con búsqueda y paginación, ficha, alta, edición y borrado lógico, con sus tests.

```bash
pnpm gen:feature proveedores proveedor
pnpm gen:feature "líneas de pedido" "línea de pedido" --femenino
```

- Los nombres se escriben como se dicen, con tildes. De ahí salen la carpeta y la URL (`lineas-de-pedido`), el código (`LineaDePedido`, `listLineasDePedido`), la tabla (`lineas_de_pedido`) y los textos de la interfaz ("Nueva línea de pedido"). `--femenino` concuerda los textos.
- Crea `src/features/<plural>/` y `src/app/(app)/<plural>/`, añade el modelo (nombre y notas) a `prisma/schema.prisma` y la entrada al menú, encima de la marca `gen:feature` de `src/config/navigation.ts`.
- No sobrescribe nada: si el nombre ya está en uso, se para sin escribir.

Después:

1. Añadir al modelo los campos del módulo, y a sus esquemas, tipos, campos del formulario y ficha.
2. `pnpm db:migrate --name <tabla>`.
3. Ajustar los permisos (`domain/permissions.ts`): de partida, cualquiera con sesión ve, da de alta y edita, y solo un administrador borra.
4. Cambiar el icono del menú y `pnpm check`.

Las plantillas están en `scripts/templates/feature/`. Si cambia la forma de los módulos, se cambian también las plantillas y se prueba generando un módulo de prueba; su test (`scripts/lib/feature-generator.test.ts`) comprueba que todas se sustituyen bien y que el código generado se lee sin errores.
