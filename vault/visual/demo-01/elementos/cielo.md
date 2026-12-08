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
- **Las nubes** (`nubes.js`, dentro del shader del cielo): una capa de nubes que la mirada atraviesa paso a paso, con un ruido 3D que dice cuánta nube hay en cada punto y la sombra propia hacia el sol ([[2026-12-01-01-nubes-de-verdad-y-arboleda|historial del 2026-12-01]]). Aprobado: [[v-0008-las-nubes-se-dibujan-en-un-shader|V-0008]], que reemplaza a los racimos de esferas de [[v-0007-las-nubes-son-volumenes-con-pocos-tonos|V-0007]].

### Reglas

- **Nada de bordes perfectos.** Una nube no tiene un contorno geométrico: los racimos de esferas con la panza recortada se veían "fake" (Kendry).
- **La base es casi plana pero blanda**, y la nube se angosta hacia arriba en cúpulas.
- **La luz sale del sol del contrato**, no de colores pintados a mano para cada hora: así el atardecer se enciende solo.
- **La cifra de nubes decide cuánto cielo tapan**: con 0.2, motas sueltas como en las fotos de Kendry.
- **Mientras el contrato no diga la clase de nube, todas son cúmulos.** La vista no decide clima.
- **Medir los cuadros por segundo** después de cada cambio al shader (`capturar.mjs --fps --escala=2`).

## Estado

- Referencias: fotos del cielo de Kendry y la [[lamina-nubes|lámina de nubes]].
- Primera versión, con esferas ([[2026-11-29-02-nubes|historial]]): Kendry la vio falsa.
- **Segunda versión, nubes en un shader** ([[2026-12-01-01-nubes-de-verdad-y-arboleda|historial]]): **aprobada** el 2026-12-07 ([[v-0008-las-nubes-se-dibujan-en-un-shader|V-0008]]).
- **Las sombras de las nubes sobre la ciudad**, ligeras: **aprobadas** el 2026-12-08 ([[v-0009-las-nubes-echan-sombras-ligeras|V-0009]]).
- Falta: la noche. Las torres y el velo alto **quedan en espera**: Kendry puso en pausa el encargo v-0002 el 2026-12-08 ("eso es un poco irrelevante ahora mismo"), y la vista no cuenta con ellos.
