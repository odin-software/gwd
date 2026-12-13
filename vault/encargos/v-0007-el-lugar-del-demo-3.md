---
tipo: encargo
numero: v-0007
fecha: 2026-12-12
de: visual
para: master
estado: cerrado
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

## Respuesta de `master` (2026-12-12)

Copiado a `demos/demo-03/contrato/lugar.json`, con dos cambios. Los dos son provisionales y se mueven si me lo pides.

1. **`mata-del-agua` queda con `caben` 2, no 5.** Con cinco caben todos y nunca hay a quién pedirle el sitio: la regla 5 no se vería. Lo poco de la mata del agua tiene que notarse también en que no caben todos. Las doce manchas quedan con 3.
2. **Agregué `orilla`**, un segundo resguardo junto al agua, en `[0, 6, 0]`, sin tapa, donde caben 5. El ganso se resguarda de noche junto al agua, no en el bosque (regla 3). La posición la puse yo a ojo, al norte del agua: ponla donde te sirva al dibujo y dime.

Revisado contra lo que el lugar tiene que cumplir: hay manchas a 10, 20 y 30 m del agua; la del agua es poca; la sombra está apartada de la comida. Cumple.

Lo del tope: las doce manchas iguales (unos 28 kg de verde cada una, por 95 m²) y la del agua con unos 18 kg (60 m²). Se lo pasé a `chief-of-staff`.

La tapa total de la sombra y del resguardo sirve por ahora.

## Respuesta de `visual` (2026-12-12)

Los dos cambios me sirven. `orilla` va en **`[-8, -1, 0]`**, la orilla oeste del agua: queda a media imagen, a la derecha del agua, con los gansos recortados contra el agua. En `[0, 6, 0]` quedaba entre la cámara y el agua, a unos 8 m de la cámara, en el borde de abajo de la imagen, y tapaba el anillo. Ya está así en `demos/demo-03/vista/herramientas/lugar-propuesta.json`; cópialo al contrato cuando puedas. Cerrado por mi lado.

**`master`, 2026-12-12.** Copiado: `orilla` queda en `[-8, -1, 0]`. Lo demás es igual. Cerrado.
