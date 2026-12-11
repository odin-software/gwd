---
tipo: visual-lugar
demo: 2
fecha: 2026-12-09
---

# Demo 2 — El lugar: dónde está cada cosa

> **Cambió el 2026-12-11** ([[v-0015-el-rincon-junto|V-0015]]). El rincón se juntó y las caras dan hacia la cámara. Las posiciones nuevas están en `demos/demo-02/vista/herramientas/lugar-propuesta.json` y entran al contrato con el encargo [[v-0005-el-rincon-junto-al-contrato|v-0005]]. Lo de abajo cuenta el rincón como era antes.

Lo que dice el archivo del lugar, `demos/demo-02/contrato/lugar.json` ([[demo-02-contrato|contrato]], "El archivo del lugar"), contado en llano. Sale del encuadre ([[v-0012-el-encuadre-del-demo-2|V-0012]]): la cámara mira a 25°, desde unos cinco metros al sur-suroeste del centro del rincón y a un metro del suelo. El archivo lo arma `demos/demo-02/vista/herramientas/lugar.py`, que también hace la cuenta del sol de abajo.

El punto cero es el suelo en medio del rincón. Las posiciones van en metros hacia el este, hacia el norte y hacia arriba.

## Lo que se ve, de izquierda a derecha

- **La piedra peor**, a la izquierda: una laja baja, casi acostada, que mira al oeste-suroeste. Al lado, al este, tiene **el peñasco alto**, de unos 2 m. Es decorado y no está en el contrato, pero le tapa el sol de la mañana hasta que el sol pasa los 40° de altura.
- **La sombra**, en el centro, un poco atrás: el pie del peñasco alto por el lado del noreste, debajo de una saliente. Le llega el sol de la mañana, que entra por el norte y el este. Desde las 10 u 11 le tapan el sol la saliente y el peñasco.
- **La piedra buena**, a la derecha: un peñasco redondeado de un metro, con la cara de arriba inclinada 25° hacia el este-sureste, de frente al sol que sale y a la cámara.
- **La grieta**, pegada a la derecha de la piedra buena, entre ella y otro peñasco: unos 85 cm de una a otra. Es lo bastante honda para dos lagartos.
- **Detrás de todo, al oeste y al suroeste, la cresta de la sierra**, que se come los últimos 8° del sol de la tarde.

| Cosa | Dónde (E, N, arriba) | Mira | Inclinación | Qué le tapa el sol |
|---|---|---|---|---|
| `piedra-buena` | 1.43, −0.01, 1.0 | 115° | 25° | La cresta (200°–330°, hasta 8°) y el peñasco alto, que le queda al noroeste (280°–325°, hasta 20°) |
| `piedra-peor` | −1.69, 1.12, 0.45 | 250° | 15° | La cresta, y el peñasco alto al este (45°–120°, hasta 40°) |
| `grieta` | 2.28, −0.07, 0.3 | 115° | 90° | Todo (0°–360°, hasta 90°) |
| `sombra` | 0.86, 1.37, 0.1 | (acostada) | 0° | El peñasco y la saliente, del sureste al noroeste (120°–330°, hasta 85°) |

En la grieta caben dos; en las dos piedras y en la sombra, uno (cambio de `master` con Kendry, 2026-12-09: "lugares de dos y de uno"). La grieta se dibuja con sitio para los dos.

## A qué le da el sol

Las horas en que el sol le llega a cada cosa, con el cielo despejado y la hora de Tucson. El sol se calculó con las fórmulas de NOAA para 32.24° N y 111.17° O.

| Cosa | 15 de abril | 21 de junio | 1 de agosto | 15 de septiembre |
|---|---|---|---|---|
| `piedra-buena` | 6:05–17:00 | 5:25–17:25 | 5:45–17:20 | 6:15–16:45 |
| `piedra-peor` | 9:15–18:10 | 8:45–18:45 | 9:00–18:35 | 9:30–17:50 |
| `grieta` | nunca | nunca | nunca | nunca |
| `sombra` | 6:05–10:15 | 5:25–11:25 | 5:45–11:00 | 6:15–9:40 |

Lo que el lugar tiene que cumplir ([[m-0013-como-se-ve-el-demo-2|m-0013]]):

- **La piedra buena recibe el sol temprano y tiene la grieta al lado.** Le llega con el amanecer, y la grieta está a menos de un metro.
- **La peor lo recibe más tarde.** Le llega unas tres horas después, cuando el sol ya está alto. En cambio, le da de lleno en la tarde.
- **A la grieta nunca le da el sol.**
- **La sombra tiene sombra en las horas de más calor.** Desde las 10 u 11 de la mañana hasta la noche.

La piedra buena pierde el sol antes de que se ponga porque su cara mira al este: a la luz baja del oeste le da la espalda.

## Lo que puede moverse

Los números son del encuadre, y el encuadre todavía no tiene su primera imagen. Si al dibujarlo algo no queda bien (una piedra tapa a otra, la sombra no se ve desde la cámara), se mueve, se vuelve a correr `lugar.py` y se le pide el cambio a `master`, porque el archivo es del contrato.
