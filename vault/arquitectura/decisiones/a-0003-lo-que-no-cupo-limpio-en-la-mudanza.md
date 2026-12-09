---
tipo: decision
numero: a-0003
fecha: 2026-12-09
estado: vigente
propuso: chief-of-staff (las seis dudas, en la respuesta de a-0001); Claude (arquitecto), lo que se decide de cada una
decidio: arquitecto
---

# A-0003 — Lo que no cupo limpio en la mudanza del motor

`chief-of-staff` sacó el motor a `motor/` ([[a-0001-sacar-el-motor-a-su-carpeta|a-0001]], merge `f763087`) con las huellas iguales, y dejó seis cosas para decidir. Ninguna cambia un número, y las seis cuestan poco de deshacer, así que las decide `arquitecto` sin preguntarle a Kendry.

| # | Qué | Qué se decide | Por qué |
|---|---|---|---|
| 1 | `clima/medida` quedó en el motor. | Se queda. | Solo cuenta lo que hace el clima, y la usan los dos demos. La regla que sale: **lo que mide un sistema va con el sistema; lo que lo compara con un lugar de verdad (los datos medidos de ese lugar) va con su demo.** |
| 2 | `lugar` tiene la forma del archivo del lugar del Demo 2, y su comentario nombra ese demo. | Se queda en el motor. Se cambia el comentario la próxima vez que se toque `lugar`, para que no nombre ningún demo. | Caben, mira, inclinación y tapa no son de ningún lugar: describen las cosas de cualquier lugar. Ese archivo es el primer paso de "un mundo es su configuración" ([[d-0031-gwd-es-primero-para-kendry|D-0031]]). Quién decide qué lleva no cambia: el contrato sigue siendo de `master`, y cada cambio llega al código por encargo, como hoy. |
| 3 | Pruebas de forma que siguen en el Demo 1 porque usan Santo Domingo (arrastre, rayos, mojarse con el lugar). | Se quedan donde están. Suben al motor cuando se toque esa regla, pasadas a un mundo de prueba. | Moverlas hoy cambiaría sus datos, y eso ya no es una mudanza. Queda anotado como pendiente. |
| 4 | Las pruebas del Demo 1 leen los mundos de prueba del motor. | Bien así. | Un demo depende del motor; al revés no. A-0002 solo prohíbe que el motor lea a los demos. |
| 5 | El ayudante de Python que comparten los dos guiones de configuración, en `motor/clima/`. | Bien así. | Es una herramienta del clima que usan dos lugares: la misma regla del 1. |
| 6 | La huella del clima de Tucson se saca desde el Demo 1 con la ruta al archivo del Demo 2. | Bien por ahora. Se arregla sola cuando el clima tenga una huella propia en el motor, o el Demo 2 la saque. | Es un comando del LEEME, no código que dependa de otro demo. |

## Pendiente, para la próxima vez que se toque

- El comentario de `motor/lugar` (punto 2).
- Las pruebas de forma del Demo 1 que usan Santo Domingo (punto 3).
