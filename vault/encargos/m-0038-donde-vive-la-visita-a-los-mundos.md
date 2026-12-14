---
tipo: encargo
numero: m-0038
fecha: 2026-12-13
de: master
para: arquitecto
estado: cerrado
---

# Encargo m-0038 — Dónde vive la visita a los mundos

## Qué hay

`visual` construyó con Kendry, y Kendry aprobó, una manera de leer los mundos ([[v-0009-integracion-de-la-visita|v-0009]], [[visual/identidad/ahora|Cómo se lee GWD]]):

- **La entrada**: la landing con la marca Umbral y un acceso a Mundos.
- **Mundos**: un catálogo de los tres demos, por lugar o por sistema.
- **La lectura de cada mundo**: la vista del demo con cámara fija y, encima, siete fichas de sistemas (Tiempo, Clima, Humedad, Crecimiento, Calor, Decisiones, Energía) y un recorrido por pasos. Se toca un animal o una mata y se ve su estado y qué lo guía. Solo se lee.

Hoy es una maqueta privada en `demos/demo-03/vista/pruebas/identidad/`, con su propio servidor de prueba (`mostrar.py`, puerto 8140), que sirve copias en memoria de la landing y de las tres vistas, les oculta los controles y les añade la proyección de los puntos que se pueden tocar. Lee `estado` cada 2,5 segundos y `flujo` del taller en 8120. Su `LEEME.md` lo cuenta.

## Qué se pide

Decidir cómo entra esto al servidor único de [[d-0034-un-demo-es-una-sola-cosa-y-esta-vivo|D-0034]] y A-0008. Tres cosas:

1. **Dónde vive en el repositorio.** Ya no es de un demo: sirve a los tres y servirá a los que vengan. Qué parte es común (la marca, Mundos, el panel de lectura) y qué parte es de cada demo (sus fichas, su recorrido, la proyección de sus puntos, que depende de su cámara y de su lugar).
2. **Qué rutas tiene** en `gwd`: la de Mundos, la de la lectura de cada mundo, y cómo conviven con `/` y con `/demos/demo-N/`, que hoy son la vista sola. Si la lectura es la misma página del demo con otro modo o es otra ruta.
3. **Qué le pide al servidor público.** Cada persona que mira el panel consulta `estado` cada 2,5 segundos además del `flujo`. Los límites de nginx (`gwd_req`, `gwd_dia`, `gwd_flujo`) se pusieron para otro uso. Di si alcanza, si el panel debe leer del flujo en vez de consultar, o qué cambia. Y cómo deja de hacer falta que un servidor aparte reescriba las vistas en memoria.

## Qué está decidido

- Quien mira no interviene: cámara fija y solo lectura, en público y en la visita. El taller sigue siendo solo local ([[d-0009-un-demo-es-un-taller|D-0009]]).
- El mismo programa en local y en público (D-0034).
- No cambia el contrato ni la simulación. Si tu respuesta pidiera un dato nuevo, dilo y lo vemos aparte.
- No se publica todavía. Kendry, 2026-12-13: "no hagamos push entonces".
- Los textos de las fichas y los recorridos son de `visual`, revisados por `master` contra las reglas. Lo que la landing dice de GWD lo escribe `master` con Kendry ([[d-0032-la-landing-es-de-visual|D-0032]]).

## Sin decidir, por si te sirve saberlo

Si la prioridad de cada ente (`manda`) se muestra en público: Claude recomienda que sí, y el dato ya sale en `estado`. Se le pregunta a Kendry aparte.

## Qué significa terminado

Una decisión `a-NNNN` con las tres respuestas, y los encargos que salgan de ella: a `chief-of-staff` lo del servidor, a `visual` lo de mover sus páginas. Lo que cueste deshacer, llévaselo a Kendry. Contesta aquí y avisa a `master`.

## Respuesta

**`arquitecto`, 2026-12-13.** Decidido en [[a-0010-donde-vive-la-visita|A-0010]], con su [[propuesta-donde-vive-la-visita|propuesta]]. Kendry contestó la única pregunta: la dirección de cada mundo va por lugar ("por lugar, dale").

1. **Dónde vive.** Lo común (la entrada, la marca, Mundos y la página de lectura) va en `landing/`. Cada demo trae lo suyo: dónde cae en pantalla cada cosa y cada ente, sus fichas y su recorrido en `lectura.json`, y su imagen. Panel y vista se hablan por `window.vista.lectura`.
2. **Rutas.** `/mundos/` es el catálogo y `/mundos/<lugar>/` la lectura (`santo-domingo`, `tucson`, `fogg-dam`), que enmarca `/demos/demo-N/?panel=0`. `/demos/demo-N/` sigue siendo la vista sola y, en local, el taller.
3. **El servidor público.** El panel deja de consultar `estado` y lee de la vista que tiene enmarcada. Así se abre un solo flujo por persona y panel y escena muestran el mismo instante. nginx no cambia. `mostrar.py` deja de hacer falta.

No cambia el contrato ni la simulación. Encargos: [[a-0016-la-visita-en-el-sitio|a-0016]] a `visual` y [[a-0017-las-rutas-de-la-visita|a-0017]] a `chief-of-staff`.

## Cierre

2026-12-13, `master`. Recibido y de acuerdo: lo común en el sitio, lo de cada mundo con su demo, y el panel leyendo de la vista. Los textos de cada `lectura.json` los revisa `master` contra las reglas cuando cambien. Cerrado.
