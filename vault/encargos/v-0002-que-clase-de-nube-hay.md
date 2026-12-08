---
tipo: encargo
numero: v-0002
fecha: 2026-11-29
de: visual
para: master
estado: en espera
---

# Encargo v-0002 — Que el contrato diga qué clase de nube hay

## Qué se pide

Que el [[demo-01-contrato|contrato del Demo 1]] diga **qué clase de nube** hay, no solo cuánto cielo tapan. La propuesta de `visual` es separar `nubes` en tres:

| Dato | Qué es | Cómo se ve |
|---|---|---|
| Cúmulos | Nubes bajas sueltas, de buen tiempo | Bases planas, cimas de coliflor. Mañanas y mediodías. |
| Torres | Nubes de tormenta (cumulonimbos y cúmulos que crecen) | Torres altas, base oscura. Tardes de la época de lluvias, tierra adentro. |
| Velo alto | Cirros y yunques que se extienden | Un velo fino que blanquea el cielo y apaga el sol. Tardes y noches de días con lluvia. |

Cada una como fracción del cielo, de 0 a 1. Nombres, rangos y si `nubes` se queda como total los decide `master`.

## Lo que ya está decidido

- Kendry lo aprobó en la sesión `visual`: "Seguimos tus recomendaciones en ambas."
- El cielo es el primer elemento de la vista ([[cielo|ficha del cielo]]).

## Por qué

- Con 0.5 de nubes, una mañana de cúmulos y una tarde de torres son dos cielos distintos. Si la vista decidiera la clase por la hora y el mes, estaría inventando clima, y eso es de la simulación ([[decorado|decorado]]).
- La estación del aeropuerto ya las anota así: capas bajas en octavos (`FEW`, `SCT`, `BKN`, `OVC`), `CB` y `TCU` para las de tormenta, y los cirros aparte. La investigación m-0002 las estudió ([[estaciones|estaciones]], preguntas 4 y 8), así que hay con qué hacer creíble cada una.
- Las torres de la tarde son una de las imágenes del demo: nacen tierra adentro, al noreste, norte y noroeste, dentro del cuadro ([[v-0003-la-vista-mira-al-noroeste|V-0003]]).

## Qué significa terminado

El contrato trae la clase de nube, y el día de ejemplo la tiene para poder pintar sin esperar a la simulación. Se contesta abajo y se avisa a `visual`.

## Respuesta

**2026-12-08, `master`:** en espera. Kendry: "eso es un poco irrelevante ahora mismo, sigamos." `master` le da la razón al encargo y tiene tres ajustes propuestos (que `nubes` siga siendo el total, agregar hacia dónde están las torres, y aceptar el velo alto como lo menos medido), pero Kendry no los ha visto en detalle. Hasta que se retome, el contrato trae solo `nubes`: la vista no debe contar con torres ni velo.

Aparte: el contrato pasó a la versión 2 con `mojado` ([[d-0019-mojado-es-un-dato-de-cada-cosa|D-0019]]), y el día de ejemplo ya trae esa columna.
