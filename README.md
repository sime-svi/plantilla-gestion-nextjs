# Plantilla

Punto de partida para aplicaciones web internas (paneles de gestión): Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Prisma 7 con PostgreSQL y Better Auth, organizado como un monolito modular (`docs/arquitectura.md`).

## Qué trae

- Entrar y salir con correo y contraseña, roles de administrador y usuario, gestión de usuarios y Mi cuenta.
- Menú lateral, tema claro y oscuro, y estados de carga, error y página no encontrada.
- Formularios, listados con búsqueda y paginación, y un generador de módulos (`pnpm gen:feature`).
- Correo a través de un puerto: consola en desarrollo, SMTP en producción y Mailpit para verlo en pruebas.
- Tests unitarios, de integración y de extremo a extremo.
- Despliegue en un VPS con Docker y Portainer (`docs/despliegue.md`).
- Contexto para Claude Code: `CLAUDE.md`, `MEMORY.md`, decisiones (ADR), glosario, bitácora, permisos y hook de formato.
- Un manual de cada proyecto en Notion, para leerlo de un vistazo, que Claude mantiene al día (`docs/manual-notion.md`).

## Crear un proyecto

Hace falta Node 22 o superior, pnpm 10 y Docker. En la carpeta de la plantilla, con todo guardado en git:

```bash
pnpm install
pnpm nuevo-proyecto ../mi-app "Mi App"
```

`mi-app` es el nombre técnico (minúsculas y guiones) y "Mi App", el que se ve en pantalla. El comando crea esa carpeta con:

- una copia limpia de la plantilla, con los nombres cambiados: paquete, pantalla, base de datos, stack de Portainer y usuarios de prueba;
- su `.env`, con un secreto nuevo y un puerto libre para su PostgreSQL;
- `MEMORY.md`, bitácora y README en blanco, la versión 0.1.0 y su propio historial de git, con un primer commit.

La plantilla no cambia. Después:

```bash
cd ../mi-app
pnpm install
pnpm db:up && pnpm db:migrate && pnpm db:seed
pnpm dev
```

y se describe el proyecto en `CLAUDE.md` («El proyecto») y en `README.md`. En la primera sesión, Claude le crea su manual en Notion a partir de la plantilla del manual.

## Trabajar en la plantilla

Como en cualquier proyecto que nazca de ella: `pnpm db:up`, `pnpm dev` y `pnpm check` antes de dar algo por hecho. Los comandos y las normas están en `CLAUDE.md`; las decisiones, en `docs/decisiones/`.

## Licencia

MIT (`LICENSE`). Los proyectos que se crean con `pnpm nuevo-proyecto` no la heredan: cada uno decide la suya.
