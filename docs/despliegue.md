# Despliegue en un VPS con Docker y Portainer

> Decisión: ADR-010. Archivos: `Dockerfile`, `docker-entrypoint.sh`, `.dockerignore`, `docker-compose.portainer.yml` y `scripts/empaquetar.ts`.

El código viaja al servidor en un `.tar.gz`, la imagen se construye allí y Portainer la despliega como un stack con tres servicios: la aplicación, su PostgreSQL y las copias diarias de la base de datos. La aplicación no abre puertos: el proxy del servidor (Nginx Proxy Manager o Traefik, según el VPS) le llega por su red y pone el HTTPS.

## Variables del stack

Se definen en Portainer, en «Environment variables». Ningún valor va en los archivos del proyecto.

| Variable | Qué es | Ejemplo o cómo generarla |
|---|---|---|
| `VERSION_APP` | Etiqueta de la imagen construida | `0.8.0-ab12cd3` (la da `pnpm empaquetar`) |
| `APP_DOMINIO` | Dominio de la aplicación, sin `https://` | `gestion.empresa.com` |
| `POSTGRES_PASSWORD` | Contraseña de su PostgreSQL. Solo letras y números: va dentro de una URL | `openssl rand -hex 24` |
| `BETTER_AUTH_SECRET` | Secreto de las sesiones. Si cambia, todas las sesiones se cierran | `openssl rand -base64 32` |
| `PROXY_RED` | Red del proxy del servidor | Con Nginx Proxy Manager, la suya (por ejemplo, `general_network`); con Traefik, la suya (por ejemplo, `traefik_public`) |
| `EMAIL_DRIVER`, `EMAIL_FROM`, `SMTP_*` | Correo, opcional. Sin ellas no se envía nada | Las de `.env.example` |
| `COPIAS_HORA`, `COPIAS_DIAS` | Hora de la copia diaria y días que se guardan | `03:30` y `14` (los de serie) |
| `TRAEFIK_ENTRYPOINT`, `TRAEFIK_CERTRESOLVER` | Solo con Traefik | Los de las demás aplicaciones del servidor (por ejemplo, `websecure` y `le`) |

Para saber la red del proxy, en el servidor: `docker network ls`.

## Primera vez

### 1. Preparar el paquete, en tu ordenador

Con todo guardado en git:

```bash
pnpm empaquetar
```

Crea `plantilla-<versión>-<commit>.tar.gz` (unos cientos de KB) con lo guardado en el último commit, sin `node_modules` ni `.env`. Si hay cambios sin guardar, avisa: no van en el paquete.

### 2. Subirlo y construir la imagen, en el servidor

Sube el `.tar.gz` por SFTP (FileZilla o WinSCP) a una carpeta del servidor, por ejemplo `/opt/plantilla/`, y por SSH (PuTTY):

```bash
cd /opt/plantilla
tar -xzf plantilla-<versión>-<commit>.tar.gz
cd plantilla-<versión>-<commit>
docker build -t plantilla-app:<versión>-<commit> .
```

Tarda unos minutos y deja una imagen de unos 140 MB. Con Docker Swarm, se construye en el nodo manager, que es donde el stack busca la imagen.

### 3. Crear el stack, en Portainer

Stacks → Add stack → nombre `plantilla` → Web editor: pega `docker-compose.portainer.yml` y define las variables de la tabla de arriba → Deploy the stack.

Al arrancar, la aplicación aplica sola las migraciones y, a los pocos segundos, Portainer la marca como `healthy`.

### 4. Publicarla con el proxy

- **Nginx Proxy Manager**: Proxy Hosts → Add Proxy Host. Domain: el dominio; Forward Hostname: `plantilla-app`; puerto `3000`. En SSL, un certificado de Let's Encrypt con «Force SSL».
- **Traefik**: en el stack, quita los `#` de los dos bloques de etiquetas (`labels` y `deploy.labels`), añade `TRAEFIK_ENTRYPOINT` y `TRAEFIK_CERTRESOLVER` y actualiza el stack. Traefik las lee solo.

### 5. Crear el primer administrador

La imagen de la aplicación no lleva las herramientas de desarrollo. Para tareas puntuales hay otra imagen, que se construye en la misma carpeta del paso 2 y reaprovecha casi todo:

```bash
docker build --target herramientas -t plantilla-herramientas .
docker run --rm --network plantilla_default \
  -e DATABASE_URL="postgresql://plantilla:<POSTGRES_PASSWORD>@plantilla-db:5432/plantilla" \
  -e BETTER_AUTH_SECRET="<el del stack>" \
  -e BETTER_AUTH_URL="https://<APP_DOMINIO>" \
  -e ADMIN_EMAIL="tu@correo.com" -e ADMIN_PASSWORD="<contraseña provisional>" -e ADMIN_NAME="Tu nombre" \
  plantilla-herramientas
docker image rm plantilla-herramientas
```

`plantilla_default` es la red del stack (`<nombre del stack>_default`; compruébalo con `docker network ls`). La contraseña queda en el historial de la terminal: cámbiala al entrar, desde Mi cuenta.

### 6. Comprobar

`https://<APP_DOMINIO>/api/health` responde `{"status":"ok","database":"ok"}`, y la aplicación deja entrar con el administrador.

## Actualizar a una versión nueva

1. En tu ordenador, `pnpm empaquetar`.
2. En el servidor, los pasos 2 y 3 de arriba con la etiqueta nueva: descomprimir y `docker build -t plantilla-app:<etiqueta nueva> .`
3. En Portainer: el stack → Editor → cambia `VERSION_APP` por la etiqueta nueva → Update the stack.

Las migraciones nuevas se aplican solas al arrancar. Si algo va mal, se vuelve a la etiqueta anterior en `VERSION_APP`, siempre que la versión nueva no traiga migraciones que la anterior no entienda.

Las imágenes antiguas se acumulan: `docker image ls plantilla-app` las lista y `docker image rm plantilla-app:<etiqueta>` borra las que ya no se usen.

## Copias de la base de datos

El servicio `plantilla-copias` hace una copia al arrancar y otra cada día a `COPIAS_HORA` (hora de Madrid), y borra las de más de `COPIAS_DIAS` días. Se guardan en el volumen `plantilla_copias-db`, en el mismo servidor: si el servidor se pierde, se pierden con él. Conviene llevarse una de vez en cuando.

- **Ver las copias**: `docker exec $(docker ps -q --filter name=plantilla-copias) ls -lh /copias`
- **Llevarse una**: `docker cp $(docker ps -q --filter name=plantilla-copias):/copias/<archivo>.dump .` y descargarla por SFTP.
- **Restaurar una**: primero para la aplicación (en Portainer, el servicio `plantilla-app` a 0 réplicas, o el contenedor parado), para que nadie escriba durante la restauración. Después:

  ```bash
  docker exec $(docker ps -q --filter name=plantilla-copias) \
    pg_restore --clean --if-exists --no-owner -d plantilla /copias/<archivo>.dump
  ```

  `--clean` borra lo que hay y lo sustituye por el contenido de la copia. Al terminar, vuelve a arrancar la aplicación.

## Con un PostgreSQL que ya está en el servidor

Si el servidor ya tiene un PostgreSQL compartido, en el stack se quitan los servicios `plantilla-db` y `plantilla-copias` (y el `depends_on` de la aplicación), y la línea de `DATABASE_URL` pasa a ser `DATABASE_URL: ${DATABASE_URL:?Falta DATABASE_URL}`, con la URL de ese servidor como variable. La aplicación tiene que compartir red con él, y las copias son cosa de ese PostgreSQL.

## Si algo falla

| Síntoma | Causa habitual |
|---|---|
| Portainer no despliega el stack: «Falta …» | Falta esa variable |
| La aplicación se reinicia y el registro dice que no puede aplicar las migraciones | PostgreSQL aún no responde (reintenta sola 30 veces) o la contraseña tiene caracteres especiales |
| El proxy da 502 o «Bad gateway» | `PROXY_RED` no es la red del proxy, o el proxy apunta a otro nombre o puerto (`plantilla-app`, `3000`) |
| Con Swarm, el servicio no arranca: «No such image» | La imagen se construyó en otro nodo: tiene que estar en el manager |
| Entrar falla siempre, incluso con la contraseña buena | `APP_DOMINIO` no es el dominio con el que se abre la aplicación |
