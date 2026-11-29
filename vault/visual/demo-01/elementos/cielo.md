---
titulo: El cielo
tipo: elemento
demo: 1
estado: en-curso
orden: 1
resumen: Más de la mitad de la imagen. El color de cada hora, las nubes de Santo Domingo, el sol.
---

# El cielo

Primer elemento del Demo 1. Kendry lo escogió el 2026-11-29: "Empecemos con el cielo." Es más de la mitad de la imagen ([[direccion|dirección]]) y lo que más cambia con la hora y el clima.

## Qué tiene que dejar notar

De la tabla de la [[direccion|dirección]]:

- **La hora.** Lo dice el color del cielo, y dónde está el sol y su resplandor.
- **Despejado o cubierto.** Cuánto cielo tapan las nubes.
- **La época.** En la de lluvias, más nubes, y torres de tormenta por la tarde, tierra adentro.
- **El viento.** Las nubes se mueven con él.

## Cómo es el cielo de Santo Domingo

Lo que encontró la investigación del clima ([[estaciones|m-0002, estaciones]] y [[literatura|literatura]], pregunta 4):

- **Casi nunca está despejado del todo ni cubierto del todo.** En días secos, el cielo despejado del todo sale en menos del 0.5 % de las horas. Lo normal son nubes sueltas.
- **Las nubes crecen de golpe entre las 9 y las 12**, tocan techo al mediodía (cerca de la mitad del cielo) y se deshacen por la tarde en los días secos. En los días de lluvia se quedan hasta las 19 o 20.
- **Hay tres clases de nube que se ven muy distintas:**
  1. **Cúmulos sueltos**, bajos: la mañana y el mediodía. Son los de las fotos de la azotea ([[referencias|Referencias]]).
  2. **Torres de tormenta** (cumulonimbos) por la tarde en la época de lluvias, tierra adentro: al noreste, norte y noroeste, o sea, dentro de nuestro cuadro.
  3. **Un velo alto** de cirros por la tarde y la noche de los días de lluvia: los yunques de las tormentas, que se extienden.
- **El alisio viene del este**, así que las nubes viajan hacia el oeste. Mirando al noroeste, en la imagen cruzarían de derecha a izquierda (lectura de Claude).

## El problema con el contrato

El contrato da **una sola cifra de nubes**: qué parte del cielo está cubierta. No dice **qué clase** de nube. Con 0.5 de nubes, una mañana de cúmulos y una tarde de torres se ven como dos cielos distintos. Si la vista lo decide sola, a partir de la hora y del mes, estaría inventando clima, y eso es de la simulación ([[decorado|decorado]]: reacciona, no decide).

Kendry aprobó pedirle a `master` que el contrato separe las nubes en tres, como las anota la estación del aeropuerto: encargo [[v-0002-que-clase-de-nube-hay|v-0002]].

## Cómo se construye

- **El fondo** (`cielo.js`): un degradado del horizonte al cénit según la altura del sol, con el horizonte cálido solo del lado del sol cuando está bajo, y el disco y el resplandor del sol.
- **Las nubes** (`nubes.js`): volúmenes con pocos tonos ([[v-0007-las-nubes-son-volumenes-con-pocos-tonos|V-0007]]). Racimos de esferas con la base plana a 750 m, sombreados en tres bandas con el sol del contrato, movidos por el viento.

### Reglas

- **La panza es un plano.** Desde abajo, el interior de las esferas cortadas se pinta donde la mirada corta la base, y solo dentro del círculo de cada esfera. Sin eso, la base se ve rebanada.
- **La cámara empieza a ver a 1 m, no a 10 cm.** Con 10 cm, las nubes a varios kilómetros pierden precisión de profundidad y salen bordes dentados.
- **Mientras el contrato no diga la clase de nube, todas son cúmulos.** La vista no decide clima.

## Estado

- Referencias: fotos del cielo de Kendry y la [[lamina-nubes|lámina de nubes]].
- Cómo se dibujan las nubes: decidido ([[v-0007-las-nubes-son-volumenes-con-pocos-tonos|V-0007]]).
- **Primera versión de las nubes hecha** ([[2026-11-29-02-nubes|historial]]). Para que Kendry la mire; no se pide aprobar todavía.
- Falta: las torres y el velo alto (esperan el contrato), el aguacero, el atardecer, la noche.
