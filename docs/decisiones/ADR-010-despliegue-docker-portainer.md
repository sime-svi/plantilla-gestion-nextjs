# ADR-010: Despliegue en un VPS con Docker y Portainer

- Estado: Aceptada
- Fecha: 2026-11-04

## Contexto

Las aplicaciones se despliegan en VPS propios o de clientes, sin GitHub ni integración continua: el código se sube en un `.tar` y se despliega desde el servidor con Docker y Portainer. Cada VPS tiene su proxy (Nginx Proxy Manager o Traefik), y alguno usa Docker Swarm.

## Decisión

1. **El código viaja en un `.tar.gz`** que genera `pnpm empaquetar` con `git archive`: solo lo guardado en git, sin `node_modules` ni `.env`. La etiqueta lleva la versión y el commit (`0.8.0-ab12cd3`).
2. **La imagen se construye en el servidor** (`docker build`) con la salida `standalone` de Next.js, en etapas: dependencias, build, migrador (CLI de Prisma) e imagen final mínima con un usuario sin privilegios. El build usa valores de relleno para las variables que valida `src/server/env.ts`; el contenedor recibe los reales del stack.
3. **Las migraciones se aplican al arrancar** el contenedor (`prisma migrate deploy`, con reintentos), antes del servidor.
4. **Portainer despliega un stack** (`docker-compose.portainer.yml`) con la aplicación, su PostgreSQL y un servicio de copias diarias con `pg_dump`. Los secretos son variables del stack, nunca parte de la imagen ni del repositorio. Vale con Swarm y sin él.
5. **El stack no se casa con un proxy**: la aplicación no publica puertos y se une a la red del proxy del servidor (`PROXY_RED`). Con Nginx Proxy Manager se configura en su web; con Traefik, activando las etiquetas que el stack trae comentadas.
6. **Las tareas puntuales** (crear el primer administrador) se hacen con una imagen aparte, `--target herramientas`, que lleva el proyecto entero.

## Alternativas consideradas

- **Integración continua y un registro de imágenes**: más automático, pero el usuario no usa GitHub ni lo necesita hoy. Se puede añadir sin cambiar el `Dockerfile`.
- **Subir la imagen ya construida (`docker save`)**: evita construir en el servidor, pero el archivo pesa cientos de MB en lugar de unos cientos de KB.
- **Node.js directo en el servidor (sin Docker)**: menos piezas, pero cada servidor tendría que tener su versión de Node y gestionar el proceso a mano; el usuario ya trabaja con Portainer.
- **Migraciones a mano en cada despliegue**: una tarea más que se puede olvidar.

## Consecuencias

- Desplegar una versión es empaquetar, subir, construir y cambiar `VERSION_APP` en Portainer; volver atrás es poner la etiqueta anterior.
- Las copias viven en el mismo servidor: hay que llevarse alguna fuera de vez en cuando (`docs/despliegue.md`).
- La imagen de herramientas pesa unos 400 MB; se construye solo cuando hace falta y se borra después.
