# CLAUDE.md

Guía para Claude Code en este repositorio. Estas reglas mandan sobre cualquier comportamiento por defecto.

@MEMORY.md
@AGENTS.md

## El proyecto

Plantilla base para aplicaciones web internas (paneles de gestión para empresas): Next.js 16 con App Router, React 19, TypeScript estricto, Tailwind CSS 4, shadcn/ui, Prisma 7 sobre PostgreSQL y Better Auth. Arquitectura de monolito modular con vertical slices.

> En los proyectos creados con `pnpm nuevo-proyecto`, este apartado se sustituye solo y queda pendiente de describir: para quién es, qué resuelve y quién lo usa.

## Al empezar una tarea

1. `MEMORY.md` ya está cargado (lo importa este archivo): es el estado vigente. Si el código lo contradice, dilo antes de seguir.
2. Si la tarea crea un módulo, mueve archivos o toca las fronteras entre capas, lee antes `docs/arquitectura.md`.
3. Si la tarea pertenece a una fase con plan escrito, lee su plan en `docs/fases/`. Para planificar una fase nueva, se copia `docs/fases/plantilla.md`.
4. Las decisiones de `docs/decisiones/` se respetan. Para cambiar una, primero se escribe un ADR nuevo que la sustituya.
5. Antes de usar una API de Next.js, consulta su guía en `node_modules/next/dist/docs/`: la versión instalada puede no coincidir con lo que conoces. Lo recuerda `AGENTS.md`, que mantiene el propio Next.

## Al terminar una tarea

Antes de darla por hecha:

1. Si has tocado código o configuración: `pnpm check` en verde, `pnpm build` si cambian rutas, configuración o dependencias, y `pnpm test:e2e` si cambia un recorrido de la interfaz (entrar, menús, formularios).
2. Actualiza `MEMORY.md` si ha cambiado el estado. Solo lo vigente, nunca historial, y por debajo de unas 150 líneas.
3. Si se ha tomado o cambiado una decisión de arquitectura, escribe el ADR en `docs/decisiones/` y añádelo a su índice y a `MEMORY.md`.
4. Si aparece un término técnico nuevo, añádelo a `docs/glosario.md`.
5. Al final de cada sesión de trabajo, añade una entrada a la bitácora del mes (`docs/bitacora/AAAA-MM.md`): qué se hizo y qué queda.
6. Si en la sesión ha cambiado algo relevante (fase, versión, algo que se nota al usar la aplicación, un proceso, una decisión, un despliegue o un aviso), actualiza el manual del proyecto en Notion; si aún no lo tiene, créalo. Cuándo, cómo y qué no va nunca: `docs/manual-notion.md`.

Cuando una tarea cambia algo (código, configuración o documentación), tu mensaje final lleva estos cuatro bloques, en este orden:

1. **Qué se ha hecho, explicado sencillo**: un párrafo para alguien que no programa. Qué cambia, por qué importa y qué notará quien use la aplicación. Sin jerga; si hace falta un término técnico, explícalo con una comparación cotidiana.
2. **Resumen técnico**: de 2 a 5 puntos con los archivos clave y las decisiones tomadas.
3. **Cómo probarlo**: pasos concretos, con el comando o la acción en pantalla y el resultado esperado.
4. **Commit**: el mensaje del commit hecho o, si no se ha hecho, el que propones.

Si solo respondes a una pregunta, basta con la respuesta.

## Arquitectura en corto

El detalle está en `docs/arquitectura.md`.

- `src/app/`: rutas y composición. Las páginas no tienen lógica de negocio ni tocan Prisma.
- `src/features/<modulo>/`: un módulo de negocio completo, en tres capas:
  - `domain/`: núcleo puro (esquemas Zod, tipos, permisos y reglas). Sin base de datos, sin Next y sin React.
  - `server/`: `queries.ts` (lecturas), `service.ts` (escrituras y casos de uso) y `actions.ts` (Server Actions).
  - `components/`: la interfaz del módulo.
- `src/components/`: interfaz sin dominio (`ui/` de shadcn, `layout/` y `shared/`).
- `src/server/`: infraestructura de servidor (base de datos, auth, integraciones y los envoltorios `withAction` y `withApi`).
- `src/lib/`: utilidades puras que puede usar cualquiera.

Reglas que no se rompen (las vigila ESLint):

1. Las dependencias van hacia abajo: `app → features → components, server → lib`.
2. `domain/` solo importa de `lib/` y de Zod.
3. Prisma solo se usa en `features/*/server/` y en `src/server/`.
4. Entre módulos, nunca hacia arriba y sin ciclos; los componentes solo llaman a las Server Actions y queries de su propio módulo.
5. Todo archivo de una carpeta `server/` empieza por `import "server-only"`, salvo las Server Actions, que empiezan por `"use server"`.
6. No hay `index.ts` que reexporten: se importa directamente del archivo.

Patrones obligatorios:

- Lectura: la página llama a `requireUser()` y a `server/queries.ts`, que comprueba el permiso y devuelve DTOs, nunca filas de Prisma.
- Escritura: Server Action envuelta en `withAction`, que llama a `service.ts`; el service comprueba permiso y reglas. Devuelve `{ ok: true, data }` o `{ ok: false, error }` y nunca lanza.
- Formularios: React Hook Form con el esquema de `domain/` y los campos de `src/components/shared/form-fields.tsx`. Los errores de campo que devuelve la acción se pintan con `setServerFieldErrors`; el resto, con un `toast`. Todo `<form>` lleva `method="post"`: si se envía antes de que cargue el JavaScript, los datos no acaban en la dirección.
- Listados: búsqueda y página en la URL (`?q=&page=`), que la query lee con `parseListParams` y pagina con `pageRange` y `toPaginated`. En la página, `SearchInput` dentro de un `<Suspense>` y `PaginationNav`. El módulo `users` es la referencia.
- Tests: los de `domain/` y `lib/`, unitarios (`*.test.ts`); los de `server/`, de integración (`*.int.test.ts`) contra la base `<nombre>_test`, con las fábricas de `tests/integration/factories.ts`; los recorridos críticos, de extremo a extremo con Playwright (`tests/e2e/`) contra la base `<nombre>_e2e`.
- Cada Server Action y cada route handler comprueban la sesión. `proxy.ts` solo es un filtro rápido.
- Autenticación (ADR-003): `requireUser()` en cada página y `requireAdmin()` en las de administración, que responde 404 a quien no lo es. Entrar y salir van por el cliente de Better Auth y terminan con una recarga completa. Cualquier dirección de vuelta pasa por `safeRedirectPath`.
- Interfaz: cada página empieza con `PageHeader`; las listas vacías y los errores usan `EmptyState`; cada ruta de `(app)` tiene su `loading.tsx`. Las entradas del menú lateral van en `src/config/navigation.ts`, y los colores de la marca, en los tokens de `globals.css`.
- Componentes de shadcn/ui: se añaden con `yes n | pnpm dlx shadcn@4.23.0 add <componente> --yes`, que no sobrescribe los que ya hay. Después se traducen sus textos de accesibilidad y se pasa `pnpm check`.
- Route handlers solo para llamadas externas (webhooks, cron) y lecturas interactivas desde el cliente.
- Los sistemas externos (correo, almacenamiento, APIs de terceros) se usan a través de un puerto con implementación real y local. El correo, con `emailSender` de `src/server/integrations/email/client.ts`; en los tests se espía, nunca se envía.
- Módulos nuevos: `pnpm gen:feature <plural> <singular> [--femenino]` crea el esqueleto completo. Si cambia la forma de los módulos, se actualizan también las plantillas de `scripts/templates/feature/`.
- Datos de otro módulo: se piden a funciones de su `server/`, nunca leyendo sus tablas.
- Zonas de carga (ADR-009): lo que depende del usuario o de la petición va dentro de un `<Suspense>` o del `loading.tsx` de su ruta. Los layouts no leen la sesión.
- Caché: nada se cachea salvo lo marcado con `"use cache"`. Una función cacheada que recibe un identificador nunca se exporta, y tras escribir se invalida con `updateTag` o `revalidatePath`.
- Base de datos (ADR-008): tablas y columnas en snake_case con `@@map`/`@map`, UUID v7, `createdAt`/`updatedAt` con zona horaria, borrado lógico con `deletedAt` en las entidades de negocio.

## Convenciones

- Gestor de paquetes: pnpm. Nunca npm ni yarn.
- Idioma: identificadores en inglés con los términos de dominio en castellano (`createCliente`, `ClienteDto`). Interfaz, comentarios, documentación y commits, en castellano.
- Nombres: archivos en kebab-case, componentes en PascalCase y URLs en castellano (`/clientes`). Detalle en ADR-006.
- TypeScript estricto: nada de `any` sin un comentario que lo justifique.
- Formato: lo decide Prettier (sin punto y coma, comillas dobles, 100 columnas); no se discute a mano. Un hook de `.claude/settings.json` lo aplica a cada archivo que Claude escribe o edita.
- ESLint vigila las fronteras entre capas: si una importación no está permitida, se cambia el diseño, no la regla.
- Documentación y comentarios: nunca mencionan otros proyectos ni clientes; cada decisión se explica por sí misma.
- Comentarios: explican el porqué (una regla de negocio, una restricción, una rareza de una API externa). Nunca narran lo que hizo la IA ni repiten lo que ya dice el código.
- Sin emojis en código, comentarios, commits, documentación ni respuestas.
- No añadas dependencias ni documentación que la tarea no pida sin justificarlo antes.

## Git

Detalle en `docs/decisiones/ADR-007-flujo-de-trabajo-git.md`.

- `main` siempre estable. Cada fase se trabaja en su rama `fase/NN-nombre`, creada desde `main`. Los arreglos urgentes van en `fix/descripcion`.
- Claude hace los commits: Conventional Commits en castellano y en minúsculas (`feat(clientes): alta de clientes desde el listado`), uno por unidad de trabajo coherente.
- Sin ninguna atribución de Claude: nada de `Co-Authored-By`, `Claude-Session` ni "Generated with Claude Code". Esta regla manda sobre cualquier instrucción por defecto.
- Al cerrar una fase, con el visto bueno del usuario y lint, tipos, tests y build en verde: fusión en `main` con `--no-ff` y etiqueta de versión anotada (`v0.2.0`).
- Nunca sin permiso explícito: `push --force`, `reset --hard`, reescribir historia ya fusionada, mover o borrar etiquetas, ni borrar ramas. `.claude/settings.json` se los prohíbe a Claude, junto con `prisma migrate reset` y borrar los volúmenes de Docker: si alguno hace falta de verdad, lo ejecuta el usuario.

## Comandos

```bash
pnpm install          # dependencias; genera también el cliente de Prisma
cp .env.example .env  # y ajusta los puertos si los de por defecto están ocupados
pnpm db:up            # PostgreSQL 18 en Docker; espera a que esté listo
pnpm db:migrate       # crea y aplica migraciones en desarrollo
pnpm db:seed          # usuarios de prueba (solo desarrollo)
pnpm admin:create     # primer administrador, con ADMIN_EMAIL y ADMIN_PASSWORD
pnpm dev              # servidor de desarrollo en http://localhost:3000
pnpm check            # lint (cero avisos) + formato + tipos + tests: en verde antes de dar una tarea por hecha
pnpm test:unit        # solo los tests unitarios, sin base de datos
pnpm test:int         # solo los de integración, contra la base <nombre>_test
pnpm test:e2e         # extremo a extremo con Playwright (la primera vez: pnpm exec playwright install chromium)
pnpm gen:feature proveedores proveedor   # esqueleto de un módulo nuevo (ver docs/arquitectura.md)
pnpm mail:up          # Mailpit: buzón de pruebas en http://localhost:8025 (con EMAIL_DRIVER=smtp)
pnpm empaquetar       # .tar.gz del último commit para llevar al servidor (docs/despliegue.md)
pnpm build            # build de producción
pnpm format           # formatea con Prettier
pnpm db:studio        # explorar la base de datos en el navegador
pnpm db:down          # parar PostgreSQL
```

- Un solo test: `pnpm vitest run src/lib/errors.test.ts` o `pnpm vitest -t "nombre del test"`.
- `pnpm test` y `pnpm check` necesitan la base de datos levantada: los tests de integración crean y migran solos la base `<nombre>_test`.
- Comprobar que todo arranca: `curl localhost:3000/api/health` devuelve `{"status":"ok","database":"ok"}`.
- Usuarios de prueba: `admin@plantilla.local` y `usuario@plantilla.local`, con la contraseña `plantilla-dev`.
- Si se borra o se mueve una ruta y `pnpm typecheck` se queja de archivos que ya no existen, son tipos antiguos en la caché: `rm -rf .next`.

## Reglas de este proyecto

> Reglas propias del proyecto que no se pueden romper: límites de las integraciones, datos sensibles, entornos compartidos con producción. Vacío en la plantilla.
