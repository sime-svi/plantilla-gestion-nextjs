# ADR-005: Prisma sin repositorios y puertos para los sistemas externos

- Estado: Aceptada
- Fecha: 2026-11-04

## Contexto

La clean architecture clásica esconde la base de datos detrás de repositorios (interfaces con su implementación) para poder cambiarla. Prisma ya es una abstracción sobre SQL, y PostgreSQL no se va a cambiar.

Los sistemas externos son otra historia. Si desarrollo usa el buzón de correo o el almacenamiento reales, lo único que evita mandar un correo a un cliente desde desarrollo son variables de "dry-run" y reglas escritas a mano. Con una interfaz por integración y una implementación local, en cambio, el flujo completo funciona en desarrollo sin credenciales reales.

## Decisión

- **Prisma se usa directamente** en `features/*/server/` (queries y service) y en `src/server/`, sin capa de repositorios. El cliente es un singleton en `src/server/db/`.
- **Cada sistema externo** (correo, almacenamiento, SharePoint, CRM, IA...) **va detrás de un puerto**: una interfaz con una implementación real y otra local, en `src/server/integrations/<sistema>/`. Su `client.ts` elige la implementación según las variables de entorno.
- En desarrollo y en los tests se usa la implementación local por defecto. La real se activa de forma explícita.
- Las protecciones de cada integración (carpetas acotadas, modo de prueba, límites de envío) viven en su adaptador real, no repartidas por los services.

## Alternativas consideradas

- **Repositorios para todo**: más archivos por operación a cambio de una independencia de la base de datos que no se va a usar.
- **Llamar a los SDK externos directamente desde los services**: menos código, pero que no se toquen sistemas reales desde desarrollo depende solo de la disciplina.

## Consecuencias

- Menos código intermedio en el acceso a datos.
- Se desarrolla y se prueba sin credenciales y sin riesgo para los sistemas reales.
- Cambiar de proveedor (de SMTP a Microsoft Graph, por ejemplo) es escribir otro adaptador.
- Como los services dependen de Prisma, sus tests son de integración contra un PostgreSQL real en Docker, no con simulaciones.
- Cada integración nueva requiere su puerto y dos adaptadores.
