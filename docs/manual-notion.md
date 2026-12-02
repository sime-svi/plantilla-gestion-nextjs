# Manual del proyecto en Notion

Cada proyecto tiene en Notion un manual para su responsable: qué es, qué hace, en qué fase está, qué falta, cómo se trabaja y qué hay que tener en cuenta. Los markdowns del repositorio son para Claude y para el código; el manual es para leerlo de un vistazo sin abrir el editor. Claude lo mantiene al día.

- **Plantilla del manual**: [Plantilla — Manual de proyecto](https://app.notion.com/p/42a961ab531c816db1c8ebf0aad938d6), en el espacio de Notion del responsable. Es la misma para todos los proyectos.
- **Manual de este proyecto**: su enlace está en `MEMORY.md`, en "Estado actual".

## Cuándo se actualiza

Al final de la sesión de trabajo, junto a la bitácora, si ha cambiado algo relevante:

- se empieza o se cierra una fase, o sale una versión;
- hay algo nuevo que se nota al usar la aplicación;
- aparece un comando o un proceso nuevo, o cambia uno de los que ya hay;
- se toma o se cambia una decisión (ADR);
- se despliega, o cambia dónde o cómo está en producción;
- aparece un aviso que haría perder tiempo si se olvida.

Los cambios internos sin efecto visible (refactorizaciones, tests, formato) no lo actualizan.

## Cómo se actualiza

1. Leer la página antes de tocarla: puede tener cambios hechos a mano, y se respetan.
2. Tocar solo los apartados afectados, con ediciones pequeñas, sin reescribir la página entera.
3. En la ficha rápida, poner la fecha y el cambio en "Actualizado", y la versión y la fase si han cambiado.
4. Añadir arriba de "Últimos cambios" una línea con la fecha y lo que cambió. Si pasan de diez, quitar la más antigua.
5. Decirlo en el resumen técnico del mensaje final.

## Cómo se escribe

- Para el responsable, no para Claude: lenguaje sencillo, frases cortas y los términos técnicos explicados.
- Solo lo vigente. El historial detallado está en la bitácora y las razones, en los ADR.
- Los nueve apartados de la plantilla son la base. Cada proyecto puede añadir los suyos (módulos, integraciones, clientes) o pasar un apartado a una subpágina cuando crezca.
- Nunca contraseñas reales, claves, secretos ni valores del `.env`. Los usuarios de prueba de desarrollo sí.
- Sin emojis.

## Si el proyecto aún no tiene manual

En `MEMORY.md` pone "Manual en Notion: por crear". En la primera sesión de trabajo:

1. Duplicar la plantilla del manual. La copia queda como página privada de primer nivel.
2. Ponerle el nombre del proyecto que se ve en pantalla, borrar el aviso inicial y rellenar cada apartado con lo que haya. En un proyecto recién creado es poco: la ficha, qué es, lo que trae de la plantilla y la fase 1 pendiente.
3. Guardar su enlace en `MEMORY.md`, en "Estado actual".

## Si Notion no está conectado

La tarea se cierra igual: se dice en el mensaje final y se apunta en la bitácora "manual de Notion pendiente", con lo que hay que poner. En la siguiente sesión con Notion se pone al día.
