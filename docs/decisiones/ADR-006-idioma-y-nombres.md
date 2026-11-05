# ADR-006: Idioma y nombres

- Estado: Aceptada
- Fecha: 2026-11-04

## Contexto

Las librerías y el framework hablan inglés; el negocio de los clientes, castellano. Sin una regla, cada archivo acaba mezclando a su manera: `obtenerUsuarioActual` junto a `useState`.

## Decisión

**Código: inglés, con los términos de dominio en castellano.**

| Qué | Convención | Ejemplo |
|---|---|---|
| Funciones y variables | camelCase en inglés con el término de dominio | `createCliente`, `listExpedientes` |
| Tipos y componentes | PascalCase | `ClienteDto`, `ClienteFormDialog` |
| Esquemas Zod | `<acción><Entidad>Schema` | `createClienteSchema` |
| Server Actions | `<acción><Entidad>Action` | `createClienteAction` |
| Permisos | `can<Acción><Entidad>` | `canEditCliente` |
| Archivos | kebab-case | `cliente-form-dialog.tsx` |
| Módulos de dominio | castellano, en plural | `features/clientes/` |
| Módulos técnicos | inglés | `features/users/`, `features/auth/` |
| URLs | castellano, porque las ve el usuario | `/clientes`, `/usuarios`, `/configuracion` |
| Constantes | UPPER_SNAKE_CASE | `MAX_FILE_SIZE` |

**Textos: castellano.** Interfaz, mensajes de error para el usuario, comentarios, documentación y commits.

Las convenciones de la base de datos (tablas, columnas, identificadores) se deciden en la fase 2.

## Alternativas consideradas

- **Todo en castellano**: coherente con el negocio, pero choca constantemente con las APIs del framework (`useState`, `findMany`, `revalidatePath`).
- **Todo en inglés**: traducir el dominio crea ambigüedades (¿"expediente" es *file*, *case* o *record*?) y aleja el código del vocabulario del cliente.

## Consecuencias

- El código encaja con el ecosistema, y el vocabulario del negocio se reconoce a primera vista.
- Los nombres son híbridos (`createCliente`); es la convención acordada, no un descuido.
