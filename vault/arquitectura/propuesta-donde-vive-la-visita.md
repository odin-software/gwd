---
tipo: propuesta
fecha: 2026-12-13
de: arquitecto
estado: por aprobar
pedido: m-0038
---

# Propuesta — Dónde vive la visita a los mundos

Contesta [[m-0038-donde-vive-la-visita-a-los-mundos|m-0038]] de `master`. La visita es la que `visual` hizo con Kendry ([[v-0009-integracion-de-la-visita|v-0009]]): la entrada con la marca Umbral, Mundos y la lectura de cada mundo.

## Lo que hay

La maqueta vive en `demos/demo-03/vista/pruebas/identidad/` y tiene su propio servidor (`mostrar.py`, puerto 8140). Mirándola de cerca, la lectura de un mundo ya está bien partida:

- **Es una página común que enmarca la vista del demo**: un `iframe` con `/demos/demo-N/?panel=0`, y encima el panel. La vista no sabe nada del panel.
- **Las vistas ya hacen casi todo lo que el servidor de prueba les arregla**: las tres esconden su panel con `?panel=0` y ya exponen `window.vista`; la del Demo 3 incluso da `datos()`.

`mostrar.py` hace tres cosas que no deberían quedarse en un servidor aparte:

1. **Esconde todo lo que no es el lienzo** con un estilo inyectado.
2. **Le agrega a `main.js` de los demos 2 y 3 la proyección de los puntos que se pueden tocar.** Esa proyección depende de la cámara y del lugar de cada demo.
3. **Reescribe la landing en memoria** para cambiarle los enlaces.

Además, el panel lee `estado` cada 2,5 segundos y la escena lee el flujo, así que entre los dos puede haber un desfase.

## 1. Dónde vive en el repositorio

**La regla: lo que sirve a todos los mundos es del sitio, y lo que depende de un mundo va con su demo.**

| Qué | Dónde | Por qué |
|---|---|---|
| La entrada, la marca, Mundos y la página de lectura (el panel, las fichas como forma, el recorrido como forma) | `landing/`, como páginas nuevas del mismo Vite | Es el sitio de gwd.systems: comparte la marca, las letras y la compilación. Ya es de `visual` ([[d-0032-la-landing-es-de-visual\|D-0032]]). |
| Dónde cae en la pantalla cada cosa y cada ente | La vista de cada demo, `demos/demo-N/vista/` | Depende de su cámara y de su lugar. Solo la vista lo sabe. |
| Las fichas y el recorrido de ese mundo: qué sistemas tiene, qué dice de cada uno, los pasos | Un archivo de cada demo, `demos/demo-N/vista/lectura.json` | Es contenido de ese mundo. `visual` lo escribe y `master` lo revisa contra las reglas. Un demo nuevo trae el suyo y la página común no cambia. |
| La imagen de cada mundo en Mundos | La vista de cada demo | También es de ese mundo. |

Lo que dice un sistema **en general** (qué es el Clima) puede ir una sola vez en `landing/`; lo que dice **de este mundo** va en el archivo del demo. Dónde va la raya en cada ficha lo decide `visual`.

**La costura entre el panel y la vista es una sola**, y cada vista la cumple: `window.vista.lectura`, de solo lectura, con dos cosas:

- `datos()`: los datos del contrato que la vista está pintando **en este momento**;
- `posiciones()`: dónde cae en la pantalla cada cosa y cada ente, por nombre, en fracciones de la pantalla.

El panel no le pide nada más a la vista. Así se quita lo que `mostrar.py` le agregaba a `main.js`.

`landing/` ya no es solo una landing: pasa a ser el sitio. Cambiarle el nombre a `sitio/` sería más claro, pero tocaría `gwd`, `juntar.sh` y el workflow. No lo pido ahora; lo dejo anotado para mirarlo más adelante.

## 2. Qué rutas tiene en `gwd`

| Ruta | Qué |
|---|---|
| `/` | La entrada. |
| `/mundos/` | El catálogo de los mundos. |
| `/mundos/<lugar>/` | La lectura de ese mundo: la página común, que enmarca su vista. Por ejemplo, `/mundos/santo-domingo/`. |
| `/demos/demo-N/` | La vista sola, como hoy, y sus datos. En local es el taller, con sus controles. En público se ve sin controles. |

- **La lectura es otra ruta, no otro modo de la misma página.** La vista sigue siendo del demo y no carga con el panel; el panel sigue siendo común y no carga con ningún demo. La que se publica y se enlaza es `/mundos/<lugar>/`.
- **Es igual en local y en público** ([[d-0034-un-demo-es-una-sola-cosa-y-esta-vivo|D-0034]]). Dentro de la lectura, la vista va con `?panel=0` y nunca muestra controles. Para meterle la mano, en local se abre `/demos/demo-N/`.
- **La landing enlaza a la lectura**, y Mundos también. `gwd` sirve las páginas nuevas desde la compilación de `landing/`, como sirve `/` hoy.

## 3. Qué le pide al servidor público

**El panel deja de consultar.** Lee de la vista que ya tiene enmarcada, con `window.vista.lectura.datos()`. La vista ya tiene su flujo abierto, así que una persona mirando la lectura abre un solo flujo y no hace ninguna consulta extra. Y como panel y escena leen lo mismo, se acaba el desfase.

Con eso, los límites de nginx alcanzan sin cambiar nada:

- `gwd_flujo` deja 12 flujos por IP, y cada lectura abre uno.
- `gwd_req` deja 20 pedidos por segundo, y la lectura solo pide al cargar.
- `gwd_dia` solo lo usa la vista del Demo 1, como hoy.

Aunque el panel siguiera consultando cada 2,5 s, cabría en `gwd_req` con mucho margen: son 0,4 pedidos por segundo por persona. Lo que no me gusta de consultar es otra cosa: cada consulta a los demos 1 y 2 calcula el mundo desde cero en `mimir`, y además da un dato que no es el que la escena pinta.

**El servidor aparte deja de hacer falta:**

- esconder los controles: lo hace `?panel=0`, que las tres vistas ya entienden;
- la proyección de los puntos: la da `window.vista.lectura.posiciones()`, dentro de cada vista;
- reescribir la landing: sobra, porque la visita pasa a estar dentro de `landing/` con sus enlaces de verdad;
- servir three.js desde una carpeta local: no hace falta en público.

No hace falta ningún dato nuevo en el contrato, y no cambia la simulación.

## Lo que sale de aquí

- **A `visual`:** mover la visita a `landing/` y a los demos, como dice la tabla del punto 1, y poner `window.vista.lectura` en las tres vistas. Al terminar, `demos/demo-03/vista/pruebas/identidad/` queda solo como el estudio de las marcas, o se borra; lo decide `visual`.
- **A `chief-of-staff`:** las rutas `/mundos/` y `/mundos/<lugar>/` en `gwd` y en `juntar.sh`, con sus pruebas, y que `/demos/demo-N/` siga igual.

## La pregunta para Kendry

La dirección de cada mundo es lo único que cuesta deshacer, porque una vez publicada, la gente la guarda y la comparte.

**¿La lectura de cada mundo se llama por su lugar (`gwd.systems/mundos/santo-domingo/`) o por su número (`gwd.systems/mundos/1/`)?**

**Recomiendo por su lugar.** Se lee sola, sirve para compartir, y coincide con cómo se recorre el catálogo, que es por lugar. No hay riesgo de que dos mundos se llamen igual, porque cada demo es otro lugar ([[d-0026-cada-demo-es-otro-lugar|D-0026]]). El número sigue en `/demos/demo-N/`, que es la dirección de trabajo.
