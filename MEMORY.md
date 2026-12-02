# MEMORY.md

Estado vigente del proyecto. `CLAUDE.md` lo carga en cada sesión, así que se mantiene corto (como mucho unas 150 líneas) y solo con lo que está en vigor. El historial va a `docs/bitacora/` y las decisiones, a `docs/decisiones/`.

## Estado actual

- Proyecto: la plantilla base. Primera versión estable, `v1.0.0`, el 2026-11-05; la `v1.0.1` añade la licencia MIT, y la `v1.1.0` (2026-12-02), el manual de cada proyecto en Notion.
- Publicada en GitHub, `sime-svi/plantilla-gestion-nextjs`, como copia sin historial.
- Fase 1 (arquitectura) cerrada el 2026-11-04: `v0.1.0`.
- Fase 2 (scaffold y calidad base) cerrada el 2026-11-04: `v0.2.0`.
- Fase 3 (autenticación) cerrada el 2026-11-04: `v0.3.0`.
- Fase 4 (esqueleto de la aplicación) cerrada el 2026-11-04: `v0.4.0`.
- Fase 5 (módulos) cerrada el 2026-11-04: `v0.5.0`. La plantilla no trae módulos de negocio de ejemplo: el usuario quitó `clientes` porque no todas las apps tienen clientes.
- Fase 6 (contexto para Claude) cerrada el 2026-11-04: `v0.6.0`. Sin documentos generados ni skills: el usuario los descartó.
- Fase 7 (pruebas de extremo a extremo) cerrada el 2026-11-04: `v0.7.0`. Sin CI, husky, commitlint ni changelog: el usuario los descartó.
- Fase 8 (despliegue) cerrada el 2026-11-05: `v0.8.0`. Imagen de Docker, stack para Portainer, copias diarias y `pnpm empaquetar` (ADR-010, `docs/despliegue.md`).
- Fase 9 (uso de la plantilla) cerrada el 2026-11-05: `v1.0.0`. `pnpm nuevo-proyecto`, README y repaso de dependencias; sin Microsoft 365, que el usuario descartó.
- Para crear un proyecto: `pnpm nuevo-proyecto ../mi-app "Mi App"` (README.md).
- Hay login, menú lateral, tema claro/oscuro, gestión de usuarios (`/usuarios`, solo administradores) y Mi cuenta (`/cuenta`).
- Manual en Notion: https://app.notion.com/p/42a961ab531c81389ee3dd4ab254175b (cómo se mantiene: `docs/manual-notion.md`).

## Fases de la plantilla

Una rama y una versión por fase (ADR-007).

1. Arquitectura: ADRs, `docs/arquitectura.md`, glosario, `CLAUDE.md` y esta memoria. `v0.1.0`.
2. Scaffold y calidad base: Next.js 16, TypeScript estricto, Tailwind 4, PostgreSQL en Docker, Prisma 7, ESLint con fronteras entre capas, Prettier y Vitest. `v0.2.0`.
3. Autenticación: Better Auth, `proxy.ts`, `requireUser()`, roles, `withAction`/`withApi`, script del primer administrador y usuarios de prueba. Se adelantó la instalación de shadcn/ui para el formulario de entrada. `v0.3.0`.
4. Esqueleto de la aplicación: layouts, sidebar, tema y diseño con shadcn/ui, y estados de error y carga. `v0.4.0`.
5. Módulos: `users` (referencia), Mi cuenta, el puerto de correo y el generador `pnpm gen:feature`. `v0.5.0`.
6. Contexto para Claude: plantilla de fase (`docs/fases/plantilla.md`) y `.claude/` (permisos y hook de formato). `v0.6.0`.
7. Pruebas de extremo a extremo con Playwright. `v0.7.0`.
8. Despliegue en un VPS con Docker y Portainer: imagen, stack, copias y `pnpm empaquetar` (ADR-010). `v0.8.0`.
9. Uso de la plantilla: `pnpm nuevo-proyecto`, README y repaso de dependencias. `v1.0.0`.

## Decisiones vigentes

| ADR | Decisión |
|---|---|
| [001](docs/decisiones/ADR-001-stack-tecnologico.md) | Next.js 16, React 19, TypeScript, Tailwind 4, shadcn/ui, Prisma 7, PostgreSQL, Zod 4 y pnpm |
| [002](docs/decisiones/ADR-002-monolito-modular.md) | Monolito modular con vertical slices |
| [003](docs/decisiones/ADR-003-autenticacion-better-auth.md) | Better Auth; el proxy solo filtra y la sesión se valida en cada página, acción y ruta. Roles `admin` y `user`; Microsoft Entra ID aplazado, con pautas |
| [004](docs/decisiones/ADR-004-lecturas-y-escrituras.md) | Lecturas con Server Components; escrituras con Server Actions |
| [005](docs/decisiones/ADR-005-datos-e-integraciones.md) | Prisma sin repositorios; puertos para los sistemas externos |
| [006](docs/decisiones/ADR-006-idioma-y-nombres.md) | Identificadores en inglés con el dominio en castellano |
| [007](docs/decisiones/ADR-007-flujo-de-trabajo-git.md) | Rama por fase, Conventional Commits y SemVer |
| [008](docs/decisiones/ADR-008-convenciones-base-de-datos.md) | snake_case con `@@map`, UUID v7, fechas con zona horaria, borrado lógico con `deletedAt` |
| [009](docs/decisiones/ADR-009-cache-components.md) | Cache Components activados: zonas de carga y caché solo a propósito |
| [010](docs/decisiones/ADR-010-despliegue-docker-portainer.md) | Despliegue: `.tar` con `pnpm empaquetar`, imagen construida en el VPS y stack de Portainer con PostgreSQL y copias; neutro respecto al proxy |

## Avisos

- En npm, la etiqueta `latest` de Prisma apunta a una versión candidata de la 8: actualizar siempre con `prisma@7` y `@prisma/client@7` explícitos.
- TypeScript fijado en 6.0.x: typescript-eslint, que usa `eslint-config-next`, solo admite versiones por debajo de la 6.1. Subir a la 7 cuando lo admita.
- ESLint 10 funciona con `eslint-config-next` 16.4.5, aunque tres de sus plugins (react, import, jsx-a11y) declaran hasta la 9 y pnpm avisa de dependencias. La 9 ya no tiene soporte.
- `import "server-only"` lanza un error fuera de Next. Vitest lo sustituye por `tests/stubs/server-only.ts`, y los scripts (`db:seed`, `admin:create`) se ejecutan con `tsx --conditions=react-server`.
- shadcn/ui 4.23 usa Base UI y el paquete `cn`, del propio shadcn, en lugar de clsx y tailwind-merge: los componentes importan `cn` de "cn". No hay `src/lib/utils.ts`, que sería un archivo barril.
- La CLI de Better Auth es el paquete `auth`, con la misma versión que `better-auth`. Al actualizar Better Auth, generar su esquema con una configuración temporal (sin `server-only`) y `--adapter prisma --dialect postgresql --output`, y comparar campos con `prisma/schema.prisma`.
- Con Cache Components, tras entrar o salir se recarga la página entera (`window.location.href`): con el router, Next restauraba el formulario de login con la contraseña escrita.
- shadcn/ui: añadir componentes con `yes n | pnpm dlx shadcn@4.23.0 add <x> --yes` (sin `yes n` pregunta si sobrescribe y se queda parado). Traducir después sus textos de accesibilidad. `src/hooks/use-mobile.ts` está reescrito con `useSyncExternalStore` (el original rompe `react-hooks/set-state-in-effect`): no sobrescribirlo. No usar `SidebarMenuSkeleton` (ancho aleatorio: desajuste de hidratación).
- Next 16.4: `error.tsx` recibe `retry()` (no `reset`) y `error: unknown`; `usePathname` en el layout necesita `<Suspense>` cuando haya rutas con parámetros sin `generateStaticParams` (NavMain ya va dentro de uno).
- `next dev` mantiene `AGENTS.md` (opción `agentRules` de Next): se versiona tal cual y `CLAUDE.md` lo importa.
- En esta máquina, la base de datos de la plantilla se publica en el puerto 55433 (`.env` local): 5432, 5433, 5435 y 55432 ya están ocupados en esta máquina.
- `src/server/env.ts` valida las variables también durante el build: el `Dockerfile` compila con valores de relleno, y el contenedor recibe los reales del stack.
- `pnpm check` incluye `format:check`: un cambio hecho con `sed` o un script sin pasar Prettier ya no se cuela.
- Prisma bloquea `migrate reset` (y lo que borre datos) cuando lo lanza un agente de IA: exige el consentimiento explícito del usuario. Los tests de integración no lo necesitan: usan `migrate deploy`, que también crea la base `_test` si no existe.
- `pnpm check` y `pnpm test:e2e` necesitan PostgreSQL levantado. No hay CI.
- `pnpm test:e2e` arranca `next dev` en el puerto 3200 contra la base `<nombre>_e2e`; no usa el build porque en producción Better Auth limita la entrada a 3 intentos cada 10 s.
- Playwright MCP: tras un clic que lanza una Server Action, la herramienta tarda unos 5 s en devolver el control y los avisos (toasts) duran 4. Para comprobar un aviso, pulsar y mirar dentro del mismo `browser_evaluate`.
- Mailpit necesita `MP_SMTP_DISABLE_RDNS=true` (ya en `docker-compose.yml`): sin él, cada correo tarda unos 6 s desde Docker y la acción que lo envía espera con él.
- La búsqueda (`contains` con `mode: "insensitive"`) distingue tildes: "perez" no encuentra "Pérez". Si un proyecto lo necesita, extensión `unaccent` de PostgreSQL.
- `.claude/settings.json`: las reglas `deny` bloquean a Claude incluso en el modo sin permisos (probado con push --force, borrar etiqueta y borrar rama). Los ajustes personales van en `.claude/settings.local.json`, fuera de git.
- `pnpm nuevo-proyecto` solo cambia los nombres técnicos que reconocen sus reglas (`scripts/lib/nuevo-proyecto.ts`): `plantilla-…`, `plantilla_…`, `@plantilla.local`, `"Plantilla"`, y el usuario y la base de datos en Docker, `.env.example` y la guía de despliegue. Un nombre técnico con otra forma necesita su regla; el comando avisa si queda alguno.
- `minimatch` está forzado a la 11 en `pnpm-workspace.yaml` (ESLint 10 trae una versión con un fallo de seguridad): quitarlo cuando ESLint lo actualice. `pnpm audit` deja un aviso bajo sin arreglo publicado, `deepmerge` en la línea de comandos de shadcn, que la aplicación no ejecuta.
- Publicar en GitHub: nunca el historial local, que guarda versiones antiguas con nombres de otros proyectos. Cada versión se publica como un commit nuevo sobre el repositorio público, con el contenido de su etiqueta (`git archive`).
