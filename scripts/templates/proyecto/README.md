# {{nombre}}

Pendiente de describir: para quién es, qué resuelve y quién lo usa.

Nace de la plantilla v{{version}}: Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Prisma 7 con PostgreSQL y Better Auth.

## Arrancar en local

Hace falta Node 22 o superior, pnpm 10 y Docker.

```bash
pnpm install
pnpm db:up        # PostgreSQL en Docker, en el puerto {{puerto}} (.env)
pnpm db:migrate
pnpm db:seed      # usuarios de prueba
pnpm dev          # http://localhost:3000
```

Usuarios de prueba: `admin@{{slug}}.local` y `usuario@{{slug}}.local`, con la contraseña `{{slug}}-dev`.

## Más

- `CLAUDE.md`: cómo se trabaja en el proyecto, con todos los comandos.
- `docs/arquitectura.md` y `docs/decisiones/`: cómo está hecho y por qué.
- `docs/despliegue.md`: cómo se lleva a producción.
