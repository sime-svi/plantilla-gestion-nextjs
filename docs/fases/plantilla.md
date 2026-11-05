# Fase NN: nombre

> Plantilla. Para planificar una fase, copia este archivo como `docs/fases/fase-NN-nombre.md` y rellénalo antes de empezar. El plan se aprueba con el usuario; durante la fase se marcan los pasos y, al cerrarla, la lista de cierre. Borra este bloque al copiarla.

- **Rama**: `fase/NN-nombre`
- **Versión al cerrar**: `v0.N.0`
- **Estado**: propuesta, en curso o cerrada (AAAA-MM-DD)

## Objetivo

Qué podrá hacer quien use la aplicación al terminar la fase, en dos o tres frases y sin jerga.

## Alcance

**Entra:**

- ...

**No entra** (y en qué fase irá, si se sabe):

- ...

## Decisiones

Lo que hay que decidir con el usuario antes de empezar y lo que se decidió. Si una decisión afecta a la arquitectura, va además a un ADR en `docs/decisiones/`.

- ...

## Pasos

Cada paso es una unidad de trabajo con su commit.

- [ ] ...

## Cómo se prueba

- **Tests**: qué cubren los unitarios (`domain/`) y los de integración (`server/`).
- **En el navegador**: los recorridos que se comprueban a mano, en escritorio y en móvil.
- **Datos**: los datos de prueba que hacen falta.

## Cierre

- [ ] `pnpm check` y `pnpm build` en verde
- [ ] Probado en el navegador
- [ ] `MEMORY.md`, bitácora, glosario y ADR al día
- [ ] Visto bueno del usuario
- [ ] Versión en `package.json`, fusión en `main` con `--no-ff` y etiqueta `v0.N.0`
