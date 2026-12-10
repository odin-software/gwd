---
tipo: visual-propuesta
demo: 2
fecha: 2026-12-09
elemento: el rincón
estado: por decidir
propuso: Claude (sesión `visual`)
---

# Que los lagartos se vean: caras hacia la cámara

Kendry, con los lagartos ya en la escena: "con este encuadre no veo nada". Escogió girar las caras de las cosas hacia la cámara (opción 1) en vez de mover la cámara.

Se probó con un archivo del lugar aparte (`demos/demo-02/vista/herramientas/lugar-propuesta.json`, en la vista con `?lugar=herramientas/lugar-propuesta.json`). El contrato no se ha tocado.

## Por qué no se veían

- **El espinoso en la piedra buena** quedaba detrás del lomo de la piedra. La cara mira a 115° (este-sureste) y la cámara la ve desde el suroeste, casi por detrás.
- **El chuckwalla en la sombra** quedaba debajo del abrigo, que la cerraba justo del lado de la cámara.
- **Los dos se echaban de frente a la cámara**, y de frente un lagarto es una mancha.

## Lo que cambia

| Cosa | Hoy | Propuesta | ¿Cambia el sol? |
|---|---|---|---|
| `piedra-buena` | en E 1.43, N −0.01, a 1.0 m; mira a 115° | en E 0.19, N −0.31, a 0.7 m, delante del peñasco; mira a 150° | Sí, poco: el primer sol llega a la misma hora; pierde ~20% del sol antes de las 10 y gana algo en la tarde |
| `grieta` | en E 2.28; mira a 115° | en E 1.04, al lado de la buena; mira a 205° (la boca, a la cámara) | No: nunca le da el sol |
| `sombra` | en E 0.86, N 1.37, detrás de las piedras | en E 2.79, N −0.37, a la derecha de la grieta | No: el abrigo se abre por abajo hacia la cámara, y de abril a septiembre el sol nunca está de ese lado a menos de 25° |
| `piedra-peor` | igual | igual | No |

Lo que pide la vista y no toca el contrato: los lagartos se echan de lado a la cámara.

Horas de sol de la piedra buena (salen de `lugar.py`):

| | 15 abr | 21 jun | 15 sep |
|---|---|---|---|
| Hoy (115°) | 6:05–17:00 | 5:25–17:25 | 6:15–16:45 |
| Propuesta (150°) | 6:05–17:45 | 5:30–17:45 | 6:15–17:40 |

Lo dibujado concuerda con el archivo como antes: unos 25 minutos tarde al amanecer en la buena. En junio, la sombra se queda sin sol hora y media antes que el archivo.

## Cómo se ve

| Hoy, 7:30 | Caras giradas, misma cámara, 12:00 |
|---|---|
| ![[caras-antes-07h30.jpg]] | ![[caras-giradas-12h00.jpg]] |

Con la cámara de V-0012, a 5 m, los lagartos siguen chicos. Más cerca (3.7 m y un cuadro de 52°) se leen bien, pero entonces la peor y la sombra quedan fuera del cuadro:

| Más cerca, 7:30 (el espinoso en la buena) | Más cerca, 12:00 (el chuckwalla en la buena) |
|---|---|
| ![[caras-giradas-cerca-07h30.jpg]] | ![[caras-giradas-cerca-12h00.jpg]] |

## Pregunta para Kendry

**¿Juntamos el rincón?** Hoy las cuatro cosas ocupan unos 5 m de ancho. Si se juntan en unos 3 m, la cámara se puede acercar y caben todas.

Recomendación de Claude: sí. Así cada lagarto ocupa unos 150 píxeles en vez de 60, y el rincón queda como el montón de peñascos de Signal Hill de las referencias. El contrato solo cambia en las posiciones, el rumbo de la grieta y el de la buena. Cuando Kendry lo apruebe, se le pide a `master` y `chief-of-staff` vuelve a correr la simulación.
