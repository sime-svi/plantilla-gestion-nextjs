# ADR-003: Autenticación con Better Auth

- Estado: Aceptada
- Fecha: 2026-11-04

## Contexto

La opción más extendida, Auth.js v5 (NextAuth), guarda la sesión en la cookie como un JWT. En la práctica:

- Con los tokens de Microsoft dentro, la cookie puede pasar de 6 KB, y entonces el proxy responde "400 Bad Request".
- Un permiso cambiado o un usuario desactivado no surten efecto hasta volver a entrar, porque la cookie solo se escribe al iniciar sesión. Evitarlo obliga a leer el usuario de la base de datos en cada petición.
- Auth.js v5 sigue en beta (5.0.0-beta.32, de julio de 2026). Desde septiembre de 2025 lo mantiene el equipo de Better Auth, que solo publica parches de seguridad y recomienda Better Auth para proyectos nuevos. En julio de 2026 Better Auth se unió a Vercel.

Además, la vulnerabilidad CVE-2025-29927 permitía saltarse el middleware de Next.js, así que el middleware no puede ser la única barrera. En Next.js 16 el middleware pasa a llamarse `proxy.ts`.

## Decisión

- **Better Auth con el adaptador de Prisma.** Las sesiones viven en la base de datos y la cookie solo lleva su identificador.
- **Correo y contraseña sin registro público**: el administrador da de alta a los usuarios y el primero lo crea un script a partir de `ADMIN_EMAIL` y `ADMIN_PASSWORD`.
- **Microsoft Entra ID opcional**: se activa si sus credenciales están en el entorno y solo deja entrar a usuarios ya dados de alta.
- **Roles** con el plugin de administración de Better Auth: `ADMIN` y `USER` de base; cada proyecto añade los suyos. Los permisos finos viven en `domain/permissions.ts` de cada módulo.
- **Tres niveles de comprobación**:
  1. `proxy.ts` solo comprueba que hay cookie de sesión, con una lista de rutas públicas: lo que no está en la lista exige sesión.
  2. `requireUser()` valida la sesión contra la base de datos en cada página, y `withAction` y `withApi` hacen lo mismo en cada acción y en cada route handler. El layout no basta: con la navegación parcial de Next.js no se vuelve a ejecutar al cambiar de página.
  3. `queries` y `service` comprueban el permiso concreto.

Los detalles de implementación se cierran en la fase 3.

## Alternativas consideradas

- **Auth.js v5**: conocido, pero en beta indefinida, en modo mantenimiento y con los problemas de sesión descritos.
- **Implementación propia** (cookie de sesión propia y Entra ID con PKCE sin SDK): control total, pero toda la seguridad se mantiene a mano en cada proyecto.
- **Servicios externos** (Clerk, Auth0): coste por usuario, datos de acceso fuera de nuestros servidores y dependencia de un proveedor.

## Consecuencias

- Desactivar a un usuario o cambiar su rol tiene efecto inmediato.
- La cookie no crece, guarde lo que guarde la sesión.
- Recuperación de contraseña, verificación de correo, doble factor y gestión de usuarios vienen incluidas.
- Validar la sesión cuesta una consulta por petición; si llegara a pesar, Better Auth permite una caché corta en la cookie.
- Better Auth añade sus tablas (`user`, `session`, `account` y `verification`) al esquema de Prisma.
- Hay que vigilar la evolución de Better Auth tras su entrada en Vercel.

## Aclaraciones (2026-11-04, fase 3)

Al implementarlo se precisaron cuatro puntos; la decisión no cambia.

- **Nombres de los roles**: son los del plugin de administración de Better Auth, `admin` y `user`, en minúsculas. Usar otros obligaría a definir además su sistema de control de acceso. El tipo `Role` de `src/lib/current-user.ts` los recoge.
- **Entrar y salir** se hacen con el cliente de Better Auth contra sus rutas (`/api/auth`), no con Server Actions: así se aplica su límite de intentos, que en las pruebas respondió 429 tras varios fallos seguidos. Después se recarga la página entera para que no quede en memoria nada de la sesión anterior (ADR-009).
- **Las páginas a las que el usuario no tiene acceso** responden 404 con `notFound()`, porque `forbidden()` de Next sigue siendo experimental. Las acciones y las rutas sí responden 403.
- **Microsoft Entra ID no se incluye en la plantilla.** La documentación de Better Auth advierte de que Microsoft no garantiza el correo del usuario: puede faltar, y el administrador de la organización puede cambiarlo. Vincular por correo una cuenta de Microsoft con un usuario dado de alta se apoyaría en un dato no verificado. El proyecto que lo necesite lo diseñará con estas pautas:
  - un tenant concreto, nunca `common`;
  - la cuenta se identifica por el claim `oid`, no por el correo;
  - el administrador da de alta al usuario y la vinculación es explícita;
  - se prueba con un registro de aplicación de Azure de pruebas, nunca con el de un cliente.
