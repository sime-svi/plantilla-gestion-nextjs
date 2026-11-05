# Glosario

Términos técnicos del proyecto explicados en lenguaje sencillo. Cuando aparece uno nuevo, se añade aquí (regla de `CLAUDE.md`).

### Activity (React)
Mecanismo con el que Next guarda escondidas las pantallas ya visitadas, con todo su estado, para que al volver atrás aparezcan al instante y como se dejaron. Por eso, tras entrar o salir, se recarga la página entera: no debe quedar nada de la sesión anterior.

### Adaptador
Ver *Puerto y adaptador*.

### ADR (registro de decisión de arquitectura)
Documento corto que recoge una decisión importante: qué se decidió, por qué y qué se descartó. Viven en `docs/decisiones/`. Es como el acta de la reunión en la que se tomó la decisión.

### Archivo barril
Un `index.ts` que reexporta todo lo de una carpeta para importarlo de una vez. En este proyecto no se usan: mezclan código de servidor y de cliente y hacen la aplicación más pesada.

### Aviso (toast)
Mensaje breve que aparece en una esquina después de una acción ("Usuario creado") y se va solo a los pocos segundos. Lo pinta la librería sonner.

### Base UI
Librería de componentes de interfaz sin estilos (menús, diálogos, botones) que se encarga del comportamiento y la accesibilidad. shadcn/ui la usa por debajo y le pone los estilos.

### Better Auth
La librería de autenticación del proyecto: comprueba contraseñas, crea y cierra sesiones, limita los intentos y gestiona roles y usuarios desactivados (ADR-003).

### Bitácora
Diario de las sesiones de trabajo, en `docs/bitacora/`, con un archivo por mes. Guarda el historial para que `MEMORY.md` solo tenga lo vigente.

### Borrado lógico
Marcar un registro como borrado (con la fecha en `deletedAt`) en lugar de eliminarlo de la base de datos. Se puede recuperar y no se pierde el historial.

### Build
Proceso que convierte el código en la versión optimizada que se instala en el servidor. Si el build falla, no se puede desplegar.

### Caché
Copia guardada de un resultado para no tener que calcularlo otra vez. En este proyecto no se guarda nada en caché salvo lo que se marca a propósito con `"use cache"`.

### Cache Components
Modo de Next en el que todo se calcula en cada petición salvo lo marcado con `"use cache"`, y la parte fija de cada página se sirve al instante mientras el resto llega después. Está activado en la plantilla (ADR-009).

### Capa
Cada nivel de responsabilidad del código: interfaz, servidor, dominio... Una capa solo puede usar las que tiene debajo, como los pisos de un edificio, que se apoyan en los de abajo y no al revés.

### Client Component
Componente de React que se ejecuta en el navegador porque necesita interacción: clics, formularios, estado. Empieza por `"use client"`.

### Commit
Una foto guardada del proyecto con un mensaje que explica qué ha cambiado. El historial de commits permite ver y deshacer cualquier cambio.

### Contenedor
Una caja aislada con un programa y todo lo que necesita para funcionar. Aquí PostgreSQL corre en un contenedor de Docker, así que nadie tiene que instalarlo en su máquina.

### Conventional Commits
Formato de mensaje de commit: `tipo(ámbito): descripción`, por ejemplo `fix(clientes): el buscador ignora las tildes`. El tipo (`feat`, `fix`, `docs`...) dice qué clase de cambio es.

### Docker
Herramienta que crea y arranca contenedores. En desarrollo levanta la base de datos (`pnpm db:up`); en producción ejecutará la aplicación.

### Dominio
Las reglas y conceptos del negocio del cliente: qué es un cliente, cuándo se confirma un viaje, quién puede borrar qué. En cada módulo vive en `domain/`, separado de la base de datos y de la pantalla.

### DTO (objeto de transferencia de datos)
La forma exacta de los datos que el servidor envía a la pantalla. Se construye a propósito con solo lo necesario, para que nunca salga un dato interno, como una contraseña cifrada.

### Endpoint
Una dirección del servidor a la que se pueden enviar peticiones, como `/api/health`.

### ESLint
Herramienta que revisa el código sin ejecutarlo y avisa de errores y de reglas rotas, como importar Prisma desde un componente.

### Espera al escribir (debounce)
Esperar a que la persona deje de teclear un momento (aquí, 300 milisegundos) antes de reaccionar. El buscador lo usa para no lanzar una búsqueda por cada letra.

### Espía (en un test)
Sustituto de una función que, en vez de hacer su trabajo, apunta cómo la han llamado. Sirve, por ejemplo, para comprobar a quién y qué correo se habría enviado sin enviar nada.

### Esqueleto de carga (skeleton)
Bloques grises con la forma de lo que va a aparecer, que se enseñan mientras llegan los datos. Evitan que la página dé saltos al cargar.

### Etiqueta (tag)
Marca con nombre en un punto concreto del historial de git, como `v1.2.0`. Señala qué código exacto tiene cada versión.

### Fábrica de datos (factory)
Función de los tests que crea datos de prueba válidos con valores por defecto, como `createTestUser()`. Así cada test solo escribe lo que le importa: "un administrador", "un usuario con este correo".

### Feature
Ver *Módulo*.

### Función en preview
Función de una herramienta que ya funciona, pero que su fabricante todavía puede cambiar en una versión futura. Se activa a propósito y se revisa al actualizar. Por ejemplo, los índices parciales de Prisma 7.

### Fusionar (merge)
Juntar el trabajo de una rama con otra; por ejemplo, llevar a `main` todo lo hecho en la rama de una fase.

### Generador de módulos
Programa que crea el esqueleto de un módulo nuevo a partir de plantillas: `pnpm gen:feature proveedores proveedor`. Como un molde de galletas: todas salen con la misma forma, y después se decoran.

### Hash de una contraseña
La contraseña no se guarda tal cual, sino transformada con una operación de un solo sentido: se puede comprobar si una contraseña escrita coincide, pero no recuperar la original. Si alguien roba la base de datos, no se lleva las contraseñas.

### Hidratación
El momento en que React, ya en el navegador, toma el control de la página que llegó pintada desde el servidor. Si lo que pinta el navegador no coincide con lo que mandó el servidor, React avisa: por eso nada de la página puede depender del azar o de la hora del navegador.

### Hook
Función de React que empieza por `use` (`useState`, `useForm`) y le da a un componente estado o comportamiento.

### Hook de Claude Code
Acción automática que Claude Code ejecuta en un momento concreto, como justo después de editar un archivo. Aquí, formatear con Prettier lo que Claude escribe. Se configura en `.claude/settings.json`.

### Imagen de Docker
Paquete con la aplicación lista para funcionar: su código, lo que necesita para ejecutarse y cómo arrancarla. Se construye una vez con `docker build` y de ella salen los contenedores. Como el molde de un pastel: el pastel que se sirve es el contenedor.

### Índice único parcial
Regla de la base de datos que impide repetir un dato, pero solo entre algunas filas. Por ejemplo, entre los registros no borrados: así el NIF de un cliente borrado se puede volver a usar.

### Límite de intentos (rate limiting)
Freno que impide probar contraseñas sin parar: tras varios intentos fallidos seguidos, el servidor responde "demasiados intentos" (código 429) durante un rato.

### Mailpit
Buzón de correo de pruebas que se instala en el propio ordenador. Recoge los correos que envía la aplicación sin dejarlos salir a internet y los enseña en el navegador. Se levanta con `pnpm mail:up`.

### Migración
Archivo que describe un cambio en la estructura de la base de datos (una tabla o una columna nueva) para aplicarlo igual en todos los entornos.

### Módulo (feature)
Una parte del negocio con todo lo que necesita: pantallas, reglas y acceso a datos. Vive entero en `src/features/<nombre>/`.

### Monolito modular
Una sola aplicación que se despliega de una vez (monolito), organizada por dentro en módulos independientes (modular). Como un edificio con un departamento en cada planta.

### ORM
Librería que permite trabajar con la base de datos escribiendo código en lugar de SQL. En este proyecto, Prisma.

### Paginación
Partir un listado largo en páginas (aquí, de 20 filas) para no cargar miles de filas de golpe. La página actual va en la dirección (`?page=2`), así que se puede compartir o volver a ella.

### Permisos de Claude Code
Lista, en `.claude/settings.json`, de lo que Claude puede hacer sin preguntar (pasar los tests, mirar el historial de git) y de lo que tiene prohibido aunque se lo pidan (forzar un envío, borrar etiquetas, ramas o la base de datos). Lo prohibido, si hace falta, lo ejecuta una persona.

### Playwright
Herramienta que maneja un navegador de verdad desde código: abre páginas, escribe en los formularios, pulsa botones y comprueba lo que se ve. Es la que hace las pruebas de extremo a extremo.

### Portainer
Panel web para manejar Docker en un servidor: desplegar stacks, ver si los contenedores están sanos, leer sus registros. Es lo que se usa en los VPS para desplegar la aplicación.

### Prettier
Herramienta que da a todo el código el mismo formato (espacios, comillas, saltos de línea) de forma automática, para que nadie lo discuta a mano.

### Prisma
El ORM del proyecto. El archivo `prisma/schema.prisma` describe las tablas, y Prisma genera el código para leerlas y escribirlas con tipos.

### Proxy (`proxy.ts`)
Código que se ejecuta antes de cada petición. Aquí solo comprueba si hay cookie de sesión y, si no la hay, manda al login. En versiones anteriores de Next se llamaba middleware.

### Proxy inverso
Programa del servidor que recibe las visitas de internet, pone el candado del HTTPS y las reparte a cada aplicación según el dominio. En los VPS es Nginx Proxy Manager o Traefik. Como la recepción de un edificio de oficinas.

### Puerto y adaptador
Un puerto es la interfaz con la que la aplicación usa un sistema externo, como "enviar un correo". Los adaptadores son las implementaciones que se conectan a él: una real (el servidor de correo) y otra local (escribe el correo en la consola). Funciona como un enchufe: la aplicación no cambia, cambia el aparato que se conecta.

### Rama (branch)
Una línea de trabajo paralela en git. Se trabaja en la rama de la fase sin tocar `main` y, al terminar, se fusiona.

### Redirección abierta (open redirect)
Fallo de seguridad en el que una dirección de la propia aplicación sirve para mandar al usuario a otra web, por ejemplo con `/login?callbackUrl=https://otra-web.com`. Se evita aceptando solo rutas internas (`safeRedirectPath`).

### Restricción única (unique)
Regla de la base de datos que impide que dos filas tengan el mismo valor en una columna, como dos usuarios con el mismo correo. Aunque la aplicación lo compruebe antes, la base de datos es la última barrera.

### Revalidar
Avisar a Next de que los datos de una página han cambiado, para que la vuelva a generar con los datos nuevos (`revalidatePath`).

### Rol
El tipo de usuario, que decide lo que puede hacer. La plantilla trae dos: `admin` (administrador) y `user` (usuario normal).

### Route handler
Archivo `route.ts` dentro de `src/app/api/` que responde a peticiones HTTP. Aquí se usa solo para llamadas desde fuera (webhooks, tareas programadas) y para lecturas interactivas.

### Seed
Script que llena la base de datos de desarrollo con datos de ejemplo para poder trabajar.

### SemVer (versionado semántico)
Forma de numerar las versiones como `MAYOR.MENOR.PARCHE`: el parche sube con un arreglo, la menor con una funcionalidad nueva y la mayor con un cambio incompatible.

### Server Action
Función del servidor que un formulario o un botón llaman directamente, sin crear una API a mano. Se usa para guardar datos. Empieza por `"use server"`.

### Server Component
Componente de React que se ejecuta en el servidor: puede leer datos directamente y envía al navegador el resultado ya preparado. Es el tipo por defecto en Next.

### `server-only`
Paquete que, importado al principio de un archivo, hace fallar el build si ese archivo acaba en el navegador. Protege el código y los secretos del servidor.

### Sesión
El registro de que un usuario ha entrado. El navegador guarda una cookie con un identificador y el servidor comprueba en la base de datos que esa sesión sigue siendo válida.

### shadcn/ui
Colección de componentes de interfaz (botones, diálogos, tablas) que se copian dentro del proyecto, en `src/components/ui/`, así que se pueden modificar.

### SMTP
El protocolo con el que los programas entregan correos a un servidor de correo, como el de Microsoft 365 o Gmail. Es el idioma común de casi todos los proveedores.

### Sondeo de estado (health check)
Dirección (`/api/health`) que responde si la aplicación funciona y llega a la base de datos. La usan Docker y la monitorización para saber si algo se ha caído.

### Stack
Grupo de contenedores que se despliegan juntos, descritos en un archivo compose: aquí, la aplicación, su base de datos y las copias. En Portainer se crea pegando ese archivo.

### Suspense (zona de carga)
Parte de una página que enseña un esqueleto de carga mientras llegan sus datos, sin bloquear el resto. El archivo `loading.tsx` crea una para toda la ruta. Con Cache Components, lo que depende del usuario tiene que ir dentro de una.

### TanStack Query
Librería que pide datos desde el navegador y los guarda en caché. Aquí solo se usa para lecturas interactivas, como un buscador.

### Test
Código que comprueba automáticamente que otro código hace lo que debe. Se ejecutan todos con `pnpm test`.

### Test de extremo a extremo (e2e)
Prueba que usa la aplicación como una persona, con un navegador de verdad: entra, navega, rellena formularios y comprueba lo que ve. Es la más lenta, pero la única que encuentra fallos que solo aparecen en pantalla. Archivos en `tests/e2e/`; se ejecutan con `pnpm test:e2e`.

### Test de integración
Test que prueba varias piezas juntas contra servicios reales: aquí, los services y las queries contra un PostgreSQL de verdad, en una base de datos solo para pruebas (`<nombre>_test`). Es más lento que uno unitario, pero detecta lo que este no ve, como una consulta mal escrita. Archivos `*.int.test.ts`; se ejecutan con `pnpm test:int`.

### Test unitario
Test que prueba una pieza sola, sin base de datos ni red, y tarda milisegundos. Es el que se usa para las reglas y los permisos de `domain/`. Se ejecutan con `pnpm test:unit`.

### Transacción
Grupo de operaciones en la base de datos que se hacen todas o ninguna. Por ejemplo, crear un usuario y su contraseña: si falla la segunda, tampoco queda el usuario a medias.

### TypeScript
JavaScript con tipos: el editor y el build avisan si un dato se usa con una forma que no es la suya, antes de que falle en producción.

### Usuario desactivado
Usuario que no puede entrar y cuyas sesiones dejan de valer, sin borrarlo. En la base de datos es el campo `banned` de Better Auth.

### UUID
Identificador único de 128 bits, como `0193a1f2-7c4e-7b2a-9f10-3d5e8c1a2b3c`. Se usa la versión 7, que empieza por la fecha de creación y por eso se ordena sola.

### Variable de entorno
Valor de configuración que la aplicación recibe desde fuera del código, como la dirección de la base de datos o una contraseña. En desarrollo se guardan en `.env`, que no se sube a git.

### Vertical slice
Organizar el código por funcionalidad y no por tipo de archivo. Como cortar una tarta en porciones: cada porción (módulo) lleva todas las capas, de la pantalla a la base de datos.

### Vitest
La herramienta que ejecuta los tests unitarios y de integración.

### VPS
Servidor privado virtual: un ordenador en un centro de datos, alquilado y siempre encendido, donde viven las aplicaciones en producción.

### Webhook
Aviso automático que un sistema externo envía a nuestra aplicación cuando pasa algo, por ejemplo un cambio en el CRM.

### Zod
Librería para definir la forma que deben tener los datos y comprobarla. El mismo esquema valida el formulario en el navegador y la petición en el servidor.
