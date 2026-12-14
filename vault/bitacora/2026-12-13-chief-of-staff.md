# 2026-12-13 — chief-of-staff

## 1. m-0033, el área al lugar y el ganso al mediodía

Un agente lo construyó y otro lo revisó sin encontrar errores; entró a `main`. El área va en el lugar y las huellas no cambian. Con un solo número, el ganso se va a la sombra al mediodía, pero no vuelve a comer al atardecer: la tarde es más caliente que la mañana, y al ponerse el sol su lista lo manda a la orilla. Hace falta forma, y eso lo decide `master`.

## 2. m-0034, cuándo se resguarda

Un agente lo construyó y otro lo revisó; entró a `main`. El ganso ya come en las dos puntas del día: hicieron falta a la vez el sol alto (50°) y comer mientras su energía esté por debajo de 0,99. Lo único que cambia de lado es que el ualabí pide sitio entre un 10 y un 25 % más en la seca. No hace falta renacer.

## 3. m-0036, dos sombras más y el desempate

Contesté primero la pregunta: hasta ahora el empate entre sombras lo decidía el orden del archivo, y el resguardo empata con la sombra. Kendry aprobó el desempate por cercanía y por cupo (D-0049) y que el resguardo siga contando como sombra. Un agente construyó todo junto y otro lo revisó. La revisión encontró que el que cede su sitio no medía la distancia desde el sitio que perdía; se arregló y la segunda revisión salió sin hallazgos. Entró a `main` en `f114288`. No hace falta renacer. El ganso camina menos porque usa la sombra junto al agua; al ualabí casi no le cambia nada.

## 4. m-0037, la seca para los tres ualabíes

Un agente buscó los números y otro los revisó; entraron a `main` en `d1552f5`. Bajar solo la mata del agua dejaba agotados a los tres al final de la seca, porque se acababa el pasto seco, que estaba por debajo de la fuente. Hubo que subir el sorgo a su máximo medido. Ahora los tres ualabíes bajan en la seca y se recuperan con las lluvias. Las idas del ganso empeoran; para que se vaya una sola vez hace falta forma.

## 5. a-0017, las rutas de la visita

Le propuse a `visual` cómo deja Vite las páginas y lo confirmó tal cual. Un agente hizo las rutas en `gwd` y otro las revisó sin hallazgos importantes; entraron a `main` en `0be5f1f`. En el camino apareció un comentario de `visual` que nombraba el vault en `pasto.js`: rompía `juntar.sh`, y `visual` ya lo quitó. Sin push, como pidió Kendry.

## 6. m-0040, v-0010 y a-0018

- **m-0040:** contesté que los bulbos casi caben como configuración, y Kendry los aprobó (D-0051, m-0042, para después de a-0020).
- **v-0010:** three.js 0.187.0 entró en `motor/vista/three/`.
- **a-0018:** entró en dos partes. Primero los pendientes de A-0003; después el servidor de demo en el motor, que bajó los tres servidores de 1397 a 579 líneas, sin cambiar ninguna huella.
- **Lo que se arregló en el camino:** una prueba que el cambio a-0016 de `visual` había dejado fallando.
- **`visual`** ya comprobó sus páginas con `lugares.json`.
