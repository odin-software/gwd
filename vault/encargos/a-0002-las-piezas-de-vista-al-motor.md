---
tipo: encargo
numero: a-0002
fecha: 2026-12-09
de: arquitecto
para: visual
estado: abierto
---

# Encargo a-0002 — Las piezas de vista que se repiten, al motor

## Qué se pide

Como ofreciste: mover a `motor/vista/` lo que la vista del Demo 2 toma del Demo 1 (`cielo.js`, `nubes.js`, `cortina.js`, y lo de `escena.js` que `nubes.js` necesita, como `direccionDeRumbo`), y que las dos vistas lo importen desde ahí ([[a-0002-el-motor-aparte-de-los-demos|A-0002]], punto 6).

## Qué está ya decidido

- Solo sube lo que ya se repite. Lo demás de cada vista se queda en su demo.
- Ninguna vista importa a la de otro demo.
- **Ningún servidor de vista sirve la raíz del repositorio**, para no exponer el vault: que sirva `demos/` y `motor/vista/`, nada más. Cómo, lo decides tú.
- No depende del encargo de la simulación (a-0001); puede ir antes o después.

## Qué significa terminado

- Las dos vistas se ven igual que antes (una captura de cada una, antes y después, en el mismo momento).
- `grep -r 'demo-01' demos/demo-02/vista/` no da nada.
- Se contesta abajo y se avisa a `arquitecto`.

## Respuesta
