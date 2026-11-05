# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# Imagen de producción (ADR-010; guía en docs/despliegue.md).
#
# Se construye en el propio servidor, en la carpeta del código:
#
#   docker build -t plantilla-app:<versión> .
#
# Etapas: dependencias → build → migrador (la CLI de Prisma, para aplicar las
# migraciones al arrancar) → imagen final mínima con la salida `standalone` de
# Next.js y un usuario sin privilegios. Aparte, `herramientas` (todo el
# proyecto con sus dependencias) para tareas puntuales como crear el primer
# administrador; solo se construye si se pide con --target herramientas.
# ---------------------------------------------------------------------------

ARG NODE_VERSION=24-alpine

# --- 1. Dependencias -------------------------------------------------------
FROM node:${NODE_VERSION} AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# Sin scripts: el postinstall (`prisma generate`) necesita el esquema, que aún
# no está aquí. El cliente de Prisma se genera en la etapa siguiente.
RUN pnpm install --frozen-lockfile --ignore-scripts

# --- 2. Build --------------------------------------------------------------
FROM node:${NODE_VERSION} AS build
WORKDIR /app
RUN corepack enable
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# El cliente de Prisma está en .gitignore: se genera aquí.
RUN pnpm prisma generate
# src/server/env.ts valida las variables al importarse, también durante el
# build. Estos valores de relleno solo existen durante este comando: compilar
# no se conecta a la base de datos, y el contenedor recibe los reales del stack.
RUN DATABASE_URL="postgresql://compilacion:compilacion@127.0.0.1:5432/compilacion" \
    BETTER_AUTH_SECRET="valor-de-relleno-solo-para-compilar-la-imagen" \
    BETTER_AUTH_URL="http://127.0.0.1:3000" \
    pnpm build
# La salida standalone copia public/ si existe; así la etapa final no depende
# de que el proyecto tenga esa carpeta.
RUN mkdir -p public
# Versiones exactas de la CLI de Prisma y de dotenv, para instalar las mismas
# en el migrador.
RUN node -p "require('prisma/package.json').version" > /tmp/version-prisma \
 && node -p "require('dotenv/package.json').version" > /tmp/version-dotenv

# --- Herramientas (solo con --target herramientas) --------------------------
# El proyecto entero con sus dependencias de desarrollo: sirve para lanzar
# scripts como `pnpm admin:create` contra la base de datos del stack.
FROM build AS herramientas
ENTRYPOINT []
CMD ["pnpm", "admin:create"]

# --- 3. Migrador -----------------------------------------------------------
# Solo lo que necesita `prisma migrate deploy`: la CLI con el motor de esquemas
# de esta plataforma (Alpine), dotenv (lo importa prisma.config.ts), la
# configuración, el esquema y las migraciones.
FROM node:${NODE_VERSION} AS migrador
WORKDIR /migrador
RUN apk add --no-cache openssl
COPY --from=build /tmp/version-prisma /tmp/version-dotenv /tmp/
RUN npm init -y >/dev/null \
 && npm install --no-audit --no-fund \
      "prisma@$(cat /tmp/version-prisma)" "dotenv@$(cat /tmp/version-dotenv)"
COPY prisma.config.ts ./
COPY prisma/schema.prisma ./prisma/schema.prisma
COPY prisma/migrations ./prisma/migrations

# --- 4. Final --------------------------------------------------------------
FROM node:${NODE_VERSION} AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
# Sin comprobaciones de versión ni avisos de la CLI de Prisma al arrancar.
ENV CHECKPOINT_DISABLE=1
ENV PRISMA_HIDE_UPDATE_MESSAGE=1

# El motor de esquemas de Prisma (migraciones) necesita OpenSSL.
RUN apk add --no-cache openssl

RUN addgroup --system --gid 1001 app \
 && adduser --system --uid 1001 --ingroup app app

COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
COPY --from=migrador --chown=app:app /migrador ./migrador
COPY --chown=app:app --chmod=0755 docker-entrypoint.sh ./docker-entrypoint.sh

USER app
EXPOSE 3000

# Para que Docker y Portainer sepan si la aplicación responde y llega a su base de datos.
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health >/dev/null || exit 1

ENTRYPOINT ["./docker-entrypoint.sh"]
