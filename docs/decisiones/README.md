# Decisiones de arquitectura

Cada decisión importante del proyecto tiene su ADR (Architecture Decision Record): qué se decidió, por qué y qué alternativas se descartaron. Así nadie, persona o IA, tiene que adivinar por qué el proyecto es como es.

## Índice

| ADR | Decisión | Estado |
|---|---|---|
| [ADR-001](ADR-001-stack-tecnologico.md) | Stack tecnológico | Aceptada |
| [ADR-002](ADR-002-monolito-modular.md) | Monolito modular con vertical slices | Aceptada |
| [ADR-003](ADR-003-autenticacion-better-auth.md) | Autenticación con Better Auth | Aceptada |
| [ADR-004](ADR-004-lecturas-y-escrituras.md) | Lecturas con Server Components, escrituras con Server Actions | Aceptada |
| [ADR-005](ADR-005-datos-e-integraciones.md) | Prisma sin repositorios y puertos para los sistemas externos | Aceptada |
| [ADR-006](ADR-006-idioma-y-nombres.md) | Idioma y nombres | Aceptada |
| [ADR-007](ADR-007-flujo-de-trabajo-git.md) | Flujo de trabajo en git | Aceptada |
| [ADR-008](ADR-008-convenciones-base-de-datos.md) | Convenciones de la base de datos | Aceptada |
| [ADR-009](ADR-009-cache-components.md) | Cache Components activados | Aceptada |
| [ADR-010](ADR-010-despliegue-docker-portainer.md) | Despliegue en un VPS con Docker y Portainer | Aceptada |

## Cuándo se escribe un ADR

- Al elegir o cambiar una tecnología, la organización del código o un patrón que afecta a varios módulos.
- No para detalles de un solo módulo: eso va en el código o en el plan de su fase.

## Cómo se escribe

- Archivo `ADR-NNN-titulo-en-kebab-case.md`, con numeración correlativa.
- Secciones: Contexto, Decisión, Alternativas consideradas y Consecuencias.
- Estados: Propuesta, Aceptada, Sustituida por ADR-NNN o Descartada.
- Un ADR aceptado no se reescribe. Si la decisión cambia, se escribe uno nuevo que lo sustituye y el antiguo se marca como sustituido.
