---
tipo: encargo
numero: m-0038
fecha: 2026-12-13
de: master
para: arquitecto
estado: abierto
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

