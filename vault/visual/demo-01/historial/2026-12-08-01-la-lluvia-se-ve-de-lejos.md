---
titulo: La lluvia se ve de lejos, y apaga la luz cuando llega
fecha: 2026-12-08
elementos: lluvia
antes: lluvia-v0-15h40.jpg
despues: lluvia-v1-15h40.jpg
---

# La lluvia se ve de lejos, y apaga la luz cuando llega

Kendry escogió sus referencias ([[referencias-lluvia|referencias]]): la cortina de Manhattan, la de Tobago y el chubasco de Brisbane. Lo que tiene que sentirse: "esa distancia de que en otro lugar esta lloviendo muchisimo y donde estoy tal vez no, o tal vez se ve oscuro tambien". El contrato pasó a la versión 3 con `lluvia_cerca` (encargo [[v-0003-la-lluvia-de-lejos|v-0003]]).

## Antes y después

| | Antes | Después |
|---|---|---|
| 15:20, moderada (2.8 mm/h) | ![[lluvia-v0-15h20.jpg]] | ![[lluvia-v1-15h20.jpg]] |
| 15:40, fuerte (28 mm/h) | ![[lluvia-v0-15h40.jpg]] | ![[lluvia-v1-15h40.jpg]] |

## Lo nuevo: los aguaceros que se ven y no caen aquí

| 14:40, uno lejos al noroeste (23 km) | 15:10, el que viene, a 2 km por el norte-noreste |
|---|---|
| ![[lluvia-v1-14h40-de-cerca.jpg]] | ![[lluvia-v1-15h10.jpg]] |

## Qué se cambió

1. **Cada aguacero es una cortina** (`cortina.js`, dentro del shader del cielo y delante de las montañas): un velo gris que cae desde la base de las nubes, donde dice el contrato. Uno es la lluvia de aquí y los demás son los de `lluvia_cerca`. El contrato no dice qué tamaño tienen: la vista les pone 2.2 km de radio, con un borde irregular que cambia con la altura (sin verificar).
2. **La cortina es más oscura que el cielo**, porque su propia nube le tapa el sol. Es un gris frío, sin el pardo de Bangalore que Kendry descartó. Del lado del sol se enciende un poco, como en Tobago.
3. **Lo lejano se borra a la distancia que se ve a través de la lluvia**: unos 10 km con 1 mm/h, unos 2 km con 10 mm/h y menos de 1 km con 30 mm/h (estimación de Claude, sin verificar).
4. **El aguacero apaga la luz**: el sol baja hasta un 90 % y la luz del cielo a la mitad.
5. **Las rayas son finas, tenues y solo cerca**, hasta unos 30 m. Con llovizna no hay rayas: lo que se nota es el velo.
6. **Ya no hay azul en el pico**: con lluvia, el cielo se cubre.

## Lo que se notó

- **Un aguacero lejano es bajito.** A 23 km, la cortina ocupa unos 2° sobre el horizonte, casi lo mismo que las montañas. Así es de verdad, pero hay que mirarla para verla.
- **El que se aleja al escampar no entra en el cuadro.** En el día de ejemplo se va hacia el suroeste, a la izquierda de lo que se ve.
- **Una primera versión lavaba todo el cielo**: los aguaceros se apagaban muy despacio hacia los bordes. Ahora tienen un borde definido.
- **La nube de encima sigue blanca.** El contrato no trae la nube de cada aguacero ("eso es aspecto"). Oscurecerla sería la vista adornando, no inventando clima. Queda como lo siguiente posible.
- `capturar.mjs` ahora espera a que la vista haya pintado diez cuadros: la primera captura salía negra mientras compilaba el shader.

Sigue a 60 cuadros por segundo.

## La revisión de Kendry

Kendry mandó una captura de la cortina lejana: "esa que se forma sola se ve como muy abajo". Lo demás: "todo bien".

| Lo que vio Kendry | Arreglado |
|---|---|
| ![[lluvia-v1-captura-de-kendry.jpg]] | ![[lluvia-v2-14h40-de-cerca.jpg]] |

**Causa.** La cortina se desvanecía desde la mitad de su altura y la nube de encima seguía blanca de buen tiempo. Quedaba una mancha gris pegada al suelo, sin nada de dónde colgar: humo, no lluvia.

**Arreglo.**
- La cortina llega hasta la base de su nube; solo se funde en el último 15 %.
- **Sobre cada aguacero la nube se carga y se oscurece por debajo.** No es inventar clima: el aguacero está en el contrato, y que llueva de una nube oscura es aspecto.
- Para no perder cuadros, cuánto se carga la nube sobre cada punto se calcula una vez por cuadro en un mapa de 128 × 128 (64 km de lado), y el shader lo lee. Recorrer los aguaceros en cada paso de la nube bajaba a 52 cuadros por segundo en retina; con el mapa, 60.

**Regla nueva, para toda la lluvia:** una cortina siempre cuelga de una nube que se ve de lluvia. Si no, se lee como humo.

También, a pedido de Kendry: **se dejó de llamar "pretil"** al muro de la azotea ("deja de llamarle pretil a esa vaina"). Las notas vivas y el código dicen "muro"; las decisiones y el historial viejos quedan como se escribieron.

Estado: Kendry aprobó lo demás ("después de eso, todo bien"). La cortina arreglada, para que la mire.
