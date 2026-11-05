# ADR-007: Flujo de trabajo en git

- Estado: Aceptada
- Fecha: 2026-11-04

## Contexto

Los proyectos se desarrollan por fases y Claude hace los commits, así que las reglas tienen que estar escritas para que el historial sea ordenado y predecible.

## Decisión

### Ramas

| Rama | Uso |
|---|---|
| `main` | Siempre estable: lo que está en producción o listo para estarlo. No se trabaja directamente en ella. |
| `fase/NN-nombre` | Una por fase, creada desde `main` (`fase/02-scaffold`). Las subfases, `fase/NN.M-nombre`. |
| `fix/descripcion` | Arreglo urgente de producción, creado desde `main`. |
| `chore/descripcion` | Mantenimiento fuera de una fase, como actualizar dependencias. |

### Commits

- Conventional Commits en castellano y en minúsculas, sin punto final y con un asunto de 72 caracteres como máximo: `tipo(ámbito): descripción`.
- Tipos: `feat` (funcionalidad), `fix` (arreglo), `refactor`, `perf`, `test`, `docs`, `style`, `build`, `ci` y `chore`.
- Ámbito: el módulo o el área (`clientes`, `auth`, `db`, `deps`).
- Si hace falta, un cuerpo separado por una línea en blanco que explique el porqué.
- Un commit por unidad de trabajo coherente.
- Sin ninguna atribución de Claude (`Co-Authored-By`, `Claude-Session`, "Generated with Claude Code").

### Cierre de una fase

1. Checklist de la fase completo y lint, tipos, tests y build en verde.
2. Visto bueno del usuario.
3. Fusión en `main` con `git merge --no-ff`, para que la fase quede agrupada en el historial.
4. Etiqueta anotada con la nueva versión y un resumen de la fase.

### Versiones

Versionado semántico, `vMAYOR.MENOR.PARCHE`:

| Cuándo | Versión |
|---|---|
| Cada fase cerrada antes de la primera puesta en producción | `v0.N.0` |
| Primera puesta en producción | `v1.0.0` |
| Nueva fase en producción | sube la menor: `v1.1.0` |
| Arreglo en producción | sube el parche: `v1.1.1` |
| Cambio incompatible (por ejemplo, una migración que exige pasos manuales) | sube la mayor: `v2.0.0` |

En la propia plantilla, las fases 1 a 8 se etiquetan de `v0.1.0` a `v0.8.0` y la fase 9 publica la `v1.0.0`.

### Qué hace Claude

- Crea las ramas, hace los commits y, al cerrar una fase con el visto bueno del usuario, fusiona y etiqueta.
- Las ramas de fase se conservan tras fusionarlas; borrarlas lo decide el usuario.
- Nunca sin permiso explícito: `push --force`, `reset --hard`, reescribir historia ya fusionada, mover o borrar etiquetas, ni borrar ramas.

El historial de cambios (`CHANGELOG.md`) se generará desde los commits al etiquetar (fase 7).

## Alternativas consideradas

- **Git Flow** (`main`, `develop`, ramas de release y de hotfix): pensado para equipos grandes con entregas programadas. Para una o dos personas es ceremonia sin beneficio.
- **Trabajar siempre en `main`**: simple, pero pierde la agrupación por fases y deja `main` a medias.
- **Fusión con squash** (un solo commit por fase): historial más corto, pero se pierde el detalle de cada paso.

## Consecuencias

- El historial se lee por fases, y cada versión etiquetada se puede volver a desplegar.
- Volver a una versión anterior es desplegar su etiqueta, con cuidado si hubo migraciones de base de datos entre medias.
- Una rama de fase larga se puede alejar de `main`: si entra un arreglo en `main`, se fusiona `main` en la rama de la fase.

## Aclaración (2026-11-05, fase 7)

No hay `CHANGELOG.md`: el usuario lo descartó en la fase 7. Lo que trae cada versión lo cuentan sus etiquetas anotadas y la bitácora. La decisión no cambia; se precisa cómo se aplica.
