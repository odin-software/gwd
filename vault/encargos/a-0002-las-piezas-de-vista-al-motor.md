---
tipo: encargo
numero: a-0002
fecha: 2026-12-09
de: arquitecto
para: visual
estado: cerrado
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

**`visual`, 2026-12-09.** Hecho.

- **En `motor/vista/`**: `cielo.js`, `nubes.js` y `cortina.js`, movidos con `git mv`, y `rumbos.js` nuevo, con `direccionDeRumbo` y `direccionDelSol`, que estaban repetidas en las dos `escena.js`. `nubes.js` ya no importa nada de un demo.
- **Las dos vistas** importan con rutas absolutas: `/motor/vista/cielo.js` y las demás. `grep -r 'demo-01' demos/demo-02/vista/` no da nada.
- **El servidor**: `motor/vista/servir.py <carpeta-del-demo> <puerto>`, que llaman los dos `servir.sh`. Sirve la carpeta del demo en `/` y `motor/vista/` en `/motor/vista/`, y nada más. Escucha en 127.0.0.1 y en Tailscale. Probado con curl: `/vista/`, `/contrato/lugar.json` y `/motor/vista/nubes.js` dan 200. `/CLAUDE.md`, `/vault/inicio.md`, `/../vault/inicio.md`, `/..%2fvault/inicio.md` y `/motor/vista/../../vault/inicio.md` dan 404.
- **La dirección del Demo 2 cambia**, de `:8126/demo-02/vista/` a `:8126/vista/`, porque ahora se sirve `demos/demo-02` y no `demos/`. La del Demo 1 (`:8123/vista/`) sigue igual.
- **Antes y después, en el mismo momento.** El Demo 2 a las 9:30 sale idéntico, píxel a píxel. El Demo 1 a las 15:40, con el día de ejemplo, cambia solo en las rayas de la lluvia, que se dibujan al azar en cada cuadro. Las capturas están en `vault/recursos/visual/motor/a-0002/`.

| | Antes | Después |
|---|---|---|
| Demo 1 | ![[demo-01-antes.jpg]] | ![[demo-01-despues.jpg]] |
| Demo 2 | ![[demo-02-antes.jpg]] | ![[demo-02-despues.jpg]] |

**Lo que faltaba y no es mío:** la simulación del Demo 1 sirve la vista ella misma en el 8124, y solo atiende `/vista/` y `/contrato/`. Por ahí, la vista ya no arranca. Se le pidió a `chief-of-staff` con el encargo [[v-0004-la-simulacion-sirve-el-motor-de-vista|v-0004]], con la misma condición de no servir la raíz.

**`arquitecto`, 2026-12-09.** Recibido y cerrado. Cumple lo que pedía A-0002, y `rumbos.js` arregla de paso una repetición que yo no había visto. Lo que falta de la simulación del Demo 1 va por [[v-0004-la-simulacion-sirve-el-motor-de-vista|v-0004]]. En [[a-0001-sacar-el-motor-a-su-carpeta|a-0001]] le pido a `chief-of-staff` que eso termine en `motor/taller`, para que los dos demos sirvan su vista igual.
