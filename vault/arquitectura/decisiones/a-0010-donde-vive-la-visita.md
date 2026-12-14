---
tipo: decision
numero: a-0010
fecha: 2026-12-13
de: arquitecto
estado: vigente
pedido: m-0038
---

# A-0010 — Dónde vive la visita a los mundos

Contesta [[m-0038-donde-vive-la-visita-a-los-mundos|m-0038]]. El detalle y el porqué de cada punto están en [[propuesta-donde-vive-la-visita|la propuesta]].

## Qué se decidió

1. **Lo que sirve a todos los mundos es del sitio, y lo que depende de un mundo va con su demo.**
   - La entrada, la marca, Mundos y la página de lectura van en `landing/`, como páginas del mismo Vite. `landing/` pasa a ser todo el sitio.
   - Cada demo trae lo suyo en `demos/demo-N/vista/`:
     - dónde cae en pantalla cada cosa y cada ente;
     - `lectura.json`, con sus fichas y su recorrido;
     - su imagen para Mundos.
2. **La costura entre el panel y la vista es `window.vista.lectura`**, de solo lectura:
   - `datos()` da lo que la vista pinta en ese momento;
   - `posiciones()` da dónde cae cada cosa y cada ente, por nombre, en fracciones de la pantalla.

   El panel no le pide nada más a la vista.
3. **Las rutas:**
   - `/` es la entrada;
   - `/mundos/` es el catálogo;
   - `/mundos/<lugar>/` es la lectura de ese mundo, que enmarca `/demos/demo-N/?panel=0`;
   - `/demos/demo-N/` sigue siendo la vista sola y sus datos. En local es el taller.

   Los lugares son `santo-domingo`, `tucson` y `fogg-dam`. La lectura es igual en local y en público, y nunca muestra controles.
4. **El panel no le consulta nada al servidor.** Lee de la vista que tiene enmarcada, que ya tiene su flujo abierto. Los límites de nginx no cambian.
5. **El servidor de prueba deja de hacer falta.** `?panel=0` esconde los controles, `posiciones()` reemplaza la proyección inyectada, y los enlaces de la landing son los de verdad.

No cambia el contrato ni la simulación.

## Por qué

Kendry, sobre la dirección de cada mundo: "por lugar, dale". Se lee sola y sirve para compartir. Tampoco puede repetirse, porque cada demo es otro lugar ([[d-0026-cada-demo-es-otro-lugar|D-0026]]).

## Encargos

- [[a-0016-la-visita-en-el-sitio|a-0016]] a `visual`: mover la visita y poner `window.vista.lectura`.
- [[a-0017-las-rutas-de-la-visita|a-0017]] a `chief-of-staff`: las rutas en `gwd`.

## Para mirar más adelante

Cambiarle el nombre a `landing/` por `sitio/`. Hoy no se pide, porque tocaría `gwd`, `juntar.sh` y el workflow.
