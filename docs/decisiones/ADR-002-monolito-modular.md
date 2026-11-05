# ADR-002: Monolito modular con vertical slices

- Estado: Aceptada
- Fecha: 2026-11-04

## Contexto

Si el código se organiza por tipo técnico (`components/clientes`, `hooks/use-clientes.ts`, `lib/services/cliente.service.ts`, `lib/validators/cliente.schema.ts`, `types/cliente.ts`, `app/api/clientes`...), cada módulo queda repartido en unas siete carpetas, y las fronteras entre módulos solo existen en la cabeza de quien programa.

Se busca una arquitectura limpia y modular que un equipo pequeño con IA pueda mantener durante años.

## Decisión

Monolito modular organizado en vertical slices:

- **Una sola aplicación Next.js**, con un solo despliegue.
- **Cada módulo de negocio vive entero en `src/features/<modulo>/`**, con tres capas:
  - `domain/`: núcleo puro (esquemas, tipos, permisos y reglas), sin base de datos, sin Next y sin React.
  - `server/`: `queries.ts` (lecturas), `service.ts` (escrituras y casos de uso) y `actions.ts` (Server Actions).
  - `components/`: la interfaz del módulo.
- **Lo compartido**: infraestructura de servidor en `src/server/`, utilidades puras en `src/lib/` e interfaz sin dominio en `src/components/`.
- **Reglas de dependencia** (detalle en `docs/arquitectura.md`): las dependencias van hacia abajo, `domain/` es puro, Prisma solo se usa en servidor, entre módulos solo se importa capa con capa y sin ciclos, todo lo de servidor lleva `server-only` y no hay archivos barril.
- Las reglas las vigila ESLint con `eslint-plugin-boundaries`; la frontera entre servidor y cliente, el build con `server-only`.

## Alternativas consideradas

- **Capas por tipo técnico**: conocida, pero dispersa cada módulo y no marca fronteras.
- **Clean o hexagonal completa** (entidades, interfaces de repositorio, casos de uso, controladores e inyección de dependencias): la más académica, pero cada operación necesita cuatro o cinco archivos. Se paga en cada CRUD una independencia de la base de datos y del framework que estos proyectos no necesitan. De ella se toman el núcleo puro y los puertos para lo externo (ADR-005).
- **Feature-Sliced Design**: muy estructurada, pero pensada para frontend; choca con el `app/` de Next.js y no organiza el servidor.
- **Monorepo con paquetes** (Turborepo, Nx): sus fronteras físicas son útiles cuando varias aplicaciones comparten código. Con una aplicación por cliente añade complejidad sin retorno.
- **Microservicios**: desproporcionado para paneles internos.

## Consecuencias

- Trabajar en un módulo es abrir una carpeta; quitarlo es borrar su carpeta, sus rutas y su modelo de datos.
- Las fronteras las comprueba una herramienta, no la memoria de quien programa.
- La lógica de negocio pura se prueba sin base de datos.
- Exige disciplina con las dependencias entre módulos: lo que comparten varios se convierte en un módulo propio.
- Se prefiere repetir un poco de código trivial antes que crear abstracciones compartidas prematuras.

## Aclaración (2026-11-04, fase 2)

Al llevar las reglas a ESLint se precisó la de las dependencias entre módulos. "Solo capa con capa" obligaba a que un módulo sacara los tipos del dominio de otro a través de su capa de servidor. Queda así: entre módulos nunca se importa hacia arriba y no hay ciclos (el dominio usa el dominio de otro; el servidor, su servidor o su dominio; los componentes, sus componentes o su dominio), y los componentes solo llaman a las Server Actions y queries de su propio módulo. La decisión no cambia; se precisa cómo se aplica. Las reglas exactas están en `eslint.config.mjs`.
