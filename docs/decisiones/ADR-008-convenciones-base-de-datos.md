# ADR-008: Convenciones de la base de datos

- Estado: Aceptada
- Fecha: 2026-11-04

## Contexto

Prisma deja por defecto los nombres del código en la base de datos: una tabla `"Cliente"` con columnas `"createdAt"`, que en PostgreSQL obligan a escribir comillas en cada consulta a mano y desentonan en cualquier herramienta de informes. Sin una convención, cada modelo acaba con su tipo de identificador (`cuid`, incremental), fechas sin zona horaria y su propia forma de marcar lo borrado (un booleano `activo`, por ejemplo). La plantilla fija una convención antes del primer modelo.

## Decisión

| Qué | Convención | Ejemplo |
|---|---|---|
| Modelos | Singular y PascalCase en el código; tabla en plural y snake_case con `@@map` | `model Cliente` → tabla `clientes` |
| Campos | camelCase en el código; columna en snake_case con `@map` | `createdAt` → `created_at` |
| Identificador | UUID v7, tipo nativo de PostgreSQL | `id String @id @default(uuid(7)) @db.Uuid` |
| Fechas de control | En todas las tablas, con zona horaria | `createdAt`, `updatedAt` con `@db.Timestamptz(3)` |
| Borrado | Lógico en las entidades de negocio; real en las tablas técnicas | `deletedAt DateTime?` |
| Importes | Decimal con dos decimales, nunca coma flotante | `@db.Decimal(12, 2)` |
| Claves foráneas | Siempre con índice y con `onDelete` explícito | `@@index([clienteId])`, `onDelete: Restrict` |
| Enumeraciones | Tipo en PascalCase mapeado a snake_case; valores en UPPER_SNAKE_CASE | `enum EstadoPedido` → `estado_pedido`, `CONFIRMADO` |

Modelo de referencia:

```prisma
model Cliente {
  id        String    @id @default(uuid(7)) @db.Uuid
  nombre    String
  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt DateTime  @updatedAt @map("updated_at") @db.Timestamptz(3)
  deletedAt DateTime? @map("deleted_at") @db.Timestamptz(3)

  @@map("clientes")
}
```

Además:

- **El UUID v7 lo genera Prisma al crear el registro**, no la base de datos. Así funciona con cualquier versión de PostgreSQL, incluidas las anteriores a la 18 que puedan tener los servidores de los clientes. Un `INSERT` escrito a mano tiene que aportar el identificador.
- **Borrado lógico**: las entidades de negocio (clientes, pedidos...) no se borran; se rellena `deletedAt`, y las queries filtran `deletedAt: null` de forma explícita. Las tablas técnicas (sesiones, verificaciones, registros temporales) sí se borran de verdad.
- **Las tablas de Better Auth** siguen estas convenciones en la medida en que Better Auth lo permita; se comprueba en la fase 3.
- **Migraciones**: `pnpm db:migrate` las crea y aplica en desarrollo y `pnpm db:deploy` las aplica en producción. Una migración ya aplicada no se edita: se crea otra.

## Alternativas consideradas

- **Nombres por defecto de Prisma**: menos líneas en el esquema, pero tablas y columnas con mayúsculas que exigen comillas en SQL.
- **Identificadores incrementales** (1, 2, 3...): más cortos, pero revelan cuántos registros hay y permiten ir probando direcciones (`/clientes/4`).
- **UUID v4 o cuid**: aleatorios del todo; los índices pierden el orden de inserción, que el v7 conserva porque empieza por la fecha.
- **UUID generado por PostgreSQL** (`uuidv7()`, desde la versión 18): ataría la plantilla a PostgreSQL 18 o posterior.
- **Booleano `activo` para el borrado**: dice si un registro está borrado, pero no cuándo.

## Consecuencias

- Las consultas SQL a mano, los informes y las herramientas externas ven nombres limpios y sin comillas.
- Los identificadores no se pueden adivinar ni revelan volumen, y se ordenan por fecha de creación.
- Las fechas no cambian de día según la zona horaria del servidor.
- Olvidar el filtro `deletedAt: null` mostraría registros borrados: lo vigilan los tests de cada módulo.
- El esquema es algo más largo por los `@map`, a cambio de una base de datos legible.

## Aclaración (2026-11-04, fase 5)

Con borrado lógico, un dato único (un NIF, un código) no puede llevar una restricción única normal: un registro borrado impediría volver a dar de alta el mismo dato. Cuando un proyecto lo necesite, se usa un **índice único parcial**, que solo se aplica a los registros no borrados:

```prisma
@@unique([nif], where: { deletedAt: null })
```

- En Prisma 7 hay que activar la función en preview `partialIndexes` (`previewFeatures` en el `generator` de `prisma/schema.prisma`); la plantilla no la trae activada. Al actualizar Prisma, se revisan sus notas por si cambia la sintaxis.
- El service comprueba el dato antes de guardar, para devolver un error en su campo, y traduce el choque con el índice (código P2002) al mismo error cuando dos altas llegan a la vez.

La decisión no cambia; se precisa cómo se aplica a los datos únicos.
