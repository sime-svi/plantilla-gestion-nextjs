#!/bin/sh
# Arranque del contenedor de la aplicación (ADR-010).
#
# 1. Aplica las migraciones pendientes con `prisma migrate deploy`. Es seguro
#    repetirlo: solo aplica las que faltan, y Prisma bloquea la tabla de
#    migraciones mientras trabaja. Si la base de datos aún no acepta conexiones
#    (al levantar el stack entero), reintenta cada 2 segundos hasta
#    MIGRAR_INTENTOS veces.
# 2. Arranca el servidor de Next.js.
#
# MIGRAR_AL_ARRANCAR=false se salta el paso 1.
set -eu

if [ "${MIGRAR_AL_ARRANCAR:-true}" = "true" ]; then
  intentos=0
  maximo="${MIGRAR_INTENTOS:-30}"
  until (cd /app/migrador && ./node_modules/.bin/prisma migrate deploy); do
    intentos=$((intentos + 1))
    if [ "$intentos" -ge "$maximo" ]; then
      echo "[arranque] No se han podido aplicar las migraciones tras $intentos intentos: la aplicación no arranca." >&2
      exit 1
    fi
    echo "[arranque] No se han podido aplicar las migraciones (¿la base de datos aún no responde?); nuevo intento en 2 s ($intentos/$maximo)." >&2
    sleep 2
  done
fi

exec node server.js
