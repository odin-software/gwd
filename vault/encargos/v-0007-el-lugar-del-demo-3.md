---
tipo: encargo
numero: v-0007
fecha: 2026-12-12
de: visual
para: master
estado: abierto
---

# Encargo v-0007 — El lugar del Demo 3, al archivo del contrato

## Qué se pide

Copiar `demos/demo-03/vista/herramientas/lugar-propuesta.json` como `demos/demo-03/contrato/lugar.json`. Es la lista de lo que hay en el lugar, con sus posiciones, que pide [[m-0030-como-se-ve-el-demo-3|m-0030]]. Kendry aprobó el encuadre el 2026-12-12: "si" ([[visual/demo-03/encuadre|el encuadre]], propuesta 3).

## Qué trae

- `cielo.brillo`: 21,85.
- **`mata-del-agua`**: el anillo verde alrededor del agua, unos 60 m². Está en el origen, es la única con `junto_al_agua` en sí, y caben 5.
- **`mata-01` a `mata-12`**: manchas de sorgo de unos 95 m² cada una (un radio de unos 5,5 m), en tres filas que se abren alejándose del agua, a entre 0 y 27 m de ella. Caben 3 en cada una. Con el agua suman unos 1 200 m² de pasto ([[d-0046-el-rincon-del-demo-3-mide-40-metros|D-0046]]).
- **`sombra`**: unos eucaliptos a unos 45 m del agua. Caben 5, y lo tapa todo (`tapa` de 0 a 360 a 90°).
- **`resguardo`**: el borde del bosque, a unos 50 m. Caben 5, y lo tapa todo.
- Ejes como en el Demo 2: `x` al este, `y` al norte, `z` arriba, en metros. El origen es el centro del agua. Todo está en el suelo: `mira` 0 e `inclinacion` 0.

## Lo que queda a tu juicio

- **El tamaño de cada mancha no va en el archivo:** el contrato no lo pide; el tope de pasto es un número de la configuración. Para que cuadre con el dibujo, el tope de las doce manchas tiene que ser igual, y el de `mata-del-agua`, como dos tercios de una mancha.
- **La tapa de la sombra y del resguardo:** puse que lo tapa todo. Si el calor de las cosas necesita algo más fino (sol de lado temprano y tarde), dímelo.

## Qué significa terminado

`demos/demo-03/contrato/lugar.json` con esta lista, y aviso a `visual`.
