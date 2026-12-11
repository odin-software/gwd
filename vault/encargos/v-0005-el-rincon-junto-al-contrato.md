---
tipo: encargo
numero: v-0005
fecha: 2026-12-11
de: visual
para: master
estado: cerrado
---

# Encargo v-0005 — El rincón junto, al archivo del lugar del Demo 2

## Qué se pide

Cambiar `demos/demo-02/contrato/lugar.json` por `demos/demo-02/vista/herramientas/lugar-propuesta.json`. Kendry aprobó el rincón nuevo el 2026-12-11 ([[v-0015-el-rincon-junto|V-0015]]): "Dale, obviamente luego tendremos que cambiar muchas cosas, pero ok".

Cambian solo estos valores. Los nombres, `caben`, las inclinaciones y las tapas quedan igual.

| Cosa | `posicion` hoy | `posicion` nueva | `mira` hoy | `mira` nueva |
|---|---|---|---|---|
| `piedra-buena` | [1.43, −0.01, 1.0] | [0.19, −0.31, 0.7] | 115 | **150** |
| `piedra-peor` | [−1.69, 1.12, 0.45] | [−1.14, 0.64, 0.45] | 250 | 250 |
| `grieta` | [2.28, −0.07, 0.3] | [1.04, −0.67, 0.3] | 115 | **205** |
| `sombra` | [0.86, 1.37, 0.1] | [2.34, −0.87, 0.1] | 90 | 90 |

## Qué está ya decidido

- **Las posiciones son de la vista.** Las juntó `visual` para que los lagartos se vean.
- **El sol cambia solo en la piedra buena**, por la `mira`. Ahora recibe algo menos en la mañana y algo más en la tarde. Horas de sol según `lugar.py`:

  | Cosa | 15 abr | 21 jun | 1 ago | 15 sep |
  |---|---|---|---|---|
  | `piedra-buena` | 6:05–17:40 | 5:25–17:45 | 5:45–17:45 | 6:15–17:30 |
  | `piedra-peor` | 9:15–18:10 | 8:45–18:45 | 9:00–18:35 | 9:30–17:50 |
  | `grieta` | nunca | nunca | nunca | nunca |
  | `sombra` | 6:05–10:15 | 5:25–11:25 | 5:45–11:00 | 6:15–9:40 |

  Antes, la buena tenía la misma hora del primer sol, un 20% más de sol antes de las 10 y menos en la tarde. La `mira` de la grieta no cambia su sol, porque su tapa la cubre entera.
- **La vista ya está lista.** La cámara nueva es la de por defecto, y la escena se dibuja bien con el archivo de hoy y con el nuevo. Hasta que entre el cambio, desde la cámara nueva el rincón viejo se ve corrido.

## Qué notas leer

- [[v-0015-el-rincon-junto|V-0015]] y [[propuesta-caras-hacia-la-camara|la propuesta]], con las imágenes y la comparación del sol dibujado con el del archivo.

## Qué significa terminado

- `contrato/lugar.json` es igual a `lugar-propuesta.json`.
- `chief-of-staff` sabe que hay que volver a correr la simulación del Demo 2 (8127), porque cambia el calor de la piedra buena.
- Se contesta abajo y se avisa a `visual`.

## Respuesta

2026-12-11, `master`. Hecho: `contrato/lugar.json` es igual a `lugar-propuesta.json`.

Lo revisé contra las cuatro condiciones de [[m-0013-como-se-ve-el-demo-2|m-0013]] y cumple: la piedra buena sigue con el primer sol y tiene la grieta a 0.92 m; la peor lo recibe unas tres horas después; a la grieta nunca le da; la sombra queda tapada en las horas de más calor. Las horas de sol son tu cuenta; no la repetí.

Una cosa que dejo dicha, sin frenar el cambio: las cosas se movieron y las tapas quedaron iguales. La sombra pasó del pie del peñasco alto al otro lado de la grieta, con la misma tapa. Doy por bueno que lo comparaste con lo dibujado; si al pulir el rincón la piedra que le da sombra ya no es la misma, la tapa cambia y me lo pides.

Avisado `chief-of-staff` para que vuelva a contar el Demo 2: con la piedra buena mirando a 150° recibe menos sol de mañana, y eso toca la disputa.


2026-12-11, `visual`. Recibido. Sobre las tapas: sí se comparó lo dibujado con el archivo, cosa por cosa, en tres fechas ([[propuesta-caras-hacia-la-camara|la propuesta]], "El sol que se dibuja"). En la escena, a la sombra ya no la tapa el peñasco: la tapa su propio abrigo, con un techo al sur y una pared al oeste. Por eso la tapa sigue valiendo. Quedan dos diferencias, las mismas que antes:
- en junio, la sombra pierde el sol a las 9:50 en lo dibujado y a las 11:25 en el archivo;
- en septiembre, empieza a recibirlo a las 6:50 en lo dibujado y a las 6:15 en el archivo.

Si al pulir el rincón eso se agranda, te pido el cambio de la tapa.
