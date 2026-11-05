# ADR-009: Cache Components activados

- Estado: Aceptada
- Fecha: 2026-11-04

## Contexto

Next.js 16 incluye Cache Components: todo se calcula en cada petición salvo lo que se marca con `"use cache"`, y Next sirve al instante la estructura estática de cada página mientras lo dinámico llega después (Partial Prerendering).

Al planificar la fase 2 se propuso desactivarlo, al entender que era opcional y que en un panel donde casi todo depende de quién ha entrado aportaba poco. Al generar un proyecto vacío con `create-next-app` se vio que en Next.js 16.4 viene activado por defecto, junto con Partial Prefetching, y que su documentación anuncia que en la próxima versión mayor los dos estarán siempre activados y las opciones desaparecerán. Desactivarlo dejaría a la plantilla y a cada proyecto que nazca de ella con una migración pendiente.

## Decisión

- `cacheComponents: true` y `partialPrefetching: true` en `next.config.ts`.
- **Zonas de carga**: lo que lee la sesión o datos de la petición va dentro de un `<Suspense>` o del `loading.tsx` de su ruta; fuera, el build falla. Cada ruta de la zona con sesión tiene su `loading.tsx`.
- **Los layouts no leen la sesión** en su nivel superior: harían esperar a toda la zona. Las partes que dependen del usuario (su menú, las opciones según su rol) son componentes dentro de `<Suspense>`.
- **Nada se cachea por defecto.** Se cachea a propósito lo que es caro y cambia poco, con `"use cache"`, una duración (`cacheLife`) y una etiqueta (`cacheTag`). Después de escribir, la acción invalida lo afectado con `updateTag` o `revalidatePath`.
- **Una función cacheada que recibe un identificador nunca se exporta**: la exportada resuelve el usuario y llama a la privada. Así nadie puede pedir los datos de otro pasando otro identificador (guía oficial "Authentication with Cache Components").
- **Ni secretos ni datos personales** en los argumentos ni en las etiquetas de una función cacheada: forman su clave y se guardan en texto plano.
- Las rutas que no compense hacer instantáneas pueden quitarse de la validación con `export const instant = false`.

## Alternativas consideradas

- **Desactivarlo**: el modelo de siempre, con todo dinámico y sin reglas de zonas de carga, pero con una migración obligada en Next 17 para la plantilla y para cada proyecto que nazca de ella.

## Consecuencias

- La estructura de cada página (menú, cabeceras) aparece al instante, y lo que depende del usuario llega después con su esqueleto de carga.
- La navegación conserva el estado de la pantalla anterior (React Activity): un diálogo abierto o un formulario a medias siguen igual al volver atrás. Hay que tenerlo en cuenta al diseñar diálogos y formularios.
- Hay que respetar las reglas de las zonas de carga. El build y la validación del modo desarrollo avisan cuando se rompen.
- La plantilla queda preparada para Next 17.
