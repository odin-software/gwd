---
tipo: visual-propuesta
demo: 2
fecha: 2026-12-09
actualizada: 2026-12-11
elemento: el rincón
estado: aprobada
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

**¿Juntamos el rincón?** Kendry, el 11: "Si, tiene sentido lo de juntar el rincon". Ver abajo.

La pregunta era: Hoy las cuatro cosas ocupan unos 5 m de ancho. Si se juntan en unos 3 m, la cámara se puede acercar y caben todas.

Recomendación de Claude: sí. Así cada lagarto ocupa unos 150 píxeles en vez de 60, y el rincón queda como el montón de peñascos de Signal Hill de las referencias. El contrato solo cambia en las posiciones, el rumbo de la grieta y el de la buena. Cuando Kendry lo apruebe, se le pide a `master` y `chief-of-staff` vuelve a correr la simulación.

## El rincón junto (2026-12-11)

Las cuatro cosas caben ahora en unos 4 m de ancho en vez de casi 6. La cámara está a 4.5 m en vez de 5, sigue baja (1.3 m) y mira un poco hacia abajo (8°). Probado con `?lugar=herramientas/lugar-propuesta.json&ojo=-1.55,1.3,4.1&cabeceo=-8`.

| 7:30: el chuckwalla en la sombra, el espinoso en la buena | 12:00: el chuckwalla en la buena | 17:00: los dos en la grieta |
|---|---|---|
| ![[rincon-junto-07h30.jpg]] | ![[rincon-junto-12h00.jpg]] | ![[rincon-junto-17h00.jpg]] |

De cerca:

| El chuckwalla bajo el abrigo, 7:30 | La cabeza del chuckwalla en la boca de la grieta, 17:00 |
|---|---|
| ![[rincon-junto-sombra-07h30.jpg]] | ![[rincon-junto-grieta-17h00.jpg]] |

**Lo que se movió:**

| Cosa | Antes (propuesta del 9) | Ahora |
|---|---|---|
| `piedra-peor` | en E −1.69, N 1.12 | en E −1.14, N 0.64; mira igual |
| `grieta` | en E 1.04, N −0.27 | en E 1.04, N −0.67, delante del lomo de la buena, que tapaba la boca |
| `sombra` | en E 2.79, N −0.37 | en E 2.34, N −0.87 |
| `piedra-buena` | igual | igual |

Y en la vista, sin tocar el contrato:

- **El peñasco alto** queda pegado al este de la peor. Ahora es más angosto y no se le encima a la buena.
- **La piedra al este de la grieta** es más angosta y más corta, para no tapar la sombra.
- **El abrigo de la sombra:** el apoyo pasa detrás, al norte, y la pared oeste es más corta. Antes las dos tapaban la boca.
- **En la grieta**, los lagartos se acomodan según hacia dónde da la boca.

**Una regla que salió de esto:** si la cámara ve adentro de un abrigo, el sol que viene del mismo lado también entra. La sombra solo se ve con la cámara baja, a menos de 25° sobre el abrigo, que es lo más bajo que llega el sol por ese lado. Desde más arriba se ve el rincón entero, pero el techo esconde al chuckwalla.

**El sol que se dibuja** (15 abr / 21 jun / 15 sep):

| Cosa | Lo dibujado | `lugar.py` |
|---|---|---|
| buena | 6:20–17:40 / 5:50–17:50 / 6:35–17:30 | 6:05–17:45 / 5:30–17:45 / 6:15–17:40 |
| peor | 9:30–18:20 / 9:25–18:50 / 9:20–18:00 | igual que hoy |
| grieta | nunca | nunca |
| sombra | 6:10–10:00 / 6:10–9:50 / 6:50–9:55 | 6:05–10:15 / 5:25–11:25 / 6:15–9:40 |

Las horas de `lugar.py` dependen solo de hacia dónde mira cada cosa y de su tapa, no de dónde está. Juntar el rincón no las cambia. Las diferencias son las de antes: unos 15 a 20 minutos al amanecer en la buena, y la sombra pierde el sol antes en junio.

Con el contrato de hoy la escena se sigue dibujando bien. La peor, que es la que depende del peñasco, conserva sus horas.

**Aprobada** por Kendry el 11: "Dale, obviamente luego tendremos que cambiar muchas cosas, pero ok" ([[v-0015-el-rincon-junto|V-0015]]). Antes de eso faltaba que la aprobara. Entonces se le pide a `master` el cambio, con las posiciones de esta tabla y los rumbos de la tabla de arriba, y la cámara nueva pasa a ser la de la vista.
