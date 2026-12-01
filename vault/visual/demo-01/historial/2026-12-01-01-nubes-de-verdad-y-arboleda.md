---
titulo: Nubes de verdad en un shader, y la arboleda
fecha: 2026-12-01
elementos: cielo, arboles
antes: escena-v1-14h00.jpg
despues: nubes-v2-14h00.jpg
---

# Nubes de verdad en un shader, y la arboleda

Kendry miró la primera versión de las nubes desde su laptop y pidió refinar el demo "un montón": "es importante que aunque gwd no le importe tanto ahora mismo la gráfica, los demos sean algo que se puedan ver decentes". Señaló tres cosas:

- **"Las nubes con esa parte chata se ven muy fake"**, y aceptó ir más lejos: "si tenemos que usar hasta shaders, es aceptable".
- **"Los árboles no tienen sentido, algunos están en techos y otros entre edificios. Y cuando está fast forward van rapidísimos."**
- **"Revísalo bien."**

## Antes y después, a las 14:00

| Antes | Después |
|---|---|
| ![[escena-v1-14h00.jpg]] | ![[nubes-v2-14h00.jpg]] |

## El día de ejemplo

| 07:00 | 09:00 | 14:00 |
|---|---|---|
| ![[nubes-v2-07h00.jpg]] | ![[nubes-v2-09h00.jpg]] | ![[nubes-v2-14h00.jpg]] |

| 15:40, aguacero | 18:30 | 19:10 | 22:00 |
|---|---|---|---|
| ![[nubes-v2-15h40.jpg]] | ![[nubes-v2-18h30.jpg]] | ![[nubes-v2-19h10.jpg]] | ![[nubes-v2-22h00.jpg]] |

## Las nubes

**Qué se veía mal.** Las nubes eran racimos de esferas cortadas por abajo. Por eso salían formas de globo, con bordes perfectos y una panza recortada, como un plato. Ninguna nube de verdad tiene un borde así.

**Qué se cambió.** Las nubes ahora se dibujan dentro del cielo, en un shader:

- Por cada pixel, la mirada atraviesa una capa de nubes (de 850 a 2150 m) en 96 pasos.
- En cada paso, un **ruido 3D** dice cuánta nube hay. Es un ruido suave con burbujas (Worley) para la coliflor, y otro más fino que muerde los bordes. Se calcula una sola vez al cargar la página.
- Donde hay nube, se mira **cuánta nube queda entre ese punto y el sol**. Así sale la sombra propia: la cima blanca y la panza gris.
- El sol detrás enciende los bordes.
- La luz es la del contrato: blanca a mediodía, crema y rosa al atardecer, nada de noche.
- **La base es casi plana pero blanda**, y la nube se angosta hacia arriba en cúpulas: más arriba, solo llegan los núcleos fuertes.
- **La cifra de nubes del contrato** decide cuánto cielo tapan: con 0.2, motas sueltas como en las fotos de Kendry; con 0.8, el cielo cargado.
- **Con lluvia**, la capa baja, se engruesa y se oscurece.
- **Se mueven con el viento**, al ritmo del reloj de la simulación, y cambian de forma despacio: unas nacen, otras se deshacen.

La altura de la base (850 m, 550 con lluvia) es una estimación de Claude, sin verificar para Santo Domingo.

Esto se aparta de [[v-0007-las-nubes-son-volumenes-con-pocos-tonos|V-0007]] ("volúmenes con pocos tonos"): las bandas de luz dan paso a una luz suave. Queda como propuesta hasta que Kendry la apruebe; si la aprueba, se escribe la decisión que reemplaza a V-0007.

**Cuánto pesa.** 60 cuadros por segundo en el Studio, también en pantalla retina (1512×945 al doble).

## Los árboles

**Qué se veía mal**, y la causa de cada cosa:

1. **Árboles encima de los techos.** En cada celda de la ciudad se ponía un árbol y, el 40 % de las veces, también un edificio en la misma celda.
2. **Copas de icosaedro y palmas como sombrillas**: geometría de maqueta.
3. **En adelantado, las copas temblaban.** El vaivén multiplicaba los segundos acumulados por la fuerza del viento. Cuando el tiempo corre rápido, el viento cambia rápido, y con cada cambio la fase saltaba.

**Qué se cambió:**

1. **Cada celda es o arboleda o edificio**, nunca las dos. Más de la mitad son arboleda, con dos o tres árboles. Pegado a la azotea solo hay árboles, como en las fotos.
2. **Los árboles miden de 6 a 11 m**, más bajos que la azotea: se ve por encima de ellos, y las copas cercanas asoman apenas sobre el pretil. Uno que otro grande, lejos.
3. **Las copas son grumos de esferas**, más oscuros por debajo. **Las palmas tienen pencas** que se abren y caen.
4. **El vaivén va a ritmo de segundos de verdad**, con su propia fase, y la fuerza del viento entra suavizada. Adelantar el día ya no acelera las ramas.

Una primera prueba con árboles de hasta 15 m tapaba las montañas. Se bajaron.

## Otros arreglos de la revisión

- **El pretil de tarde quedaba casi negro.** La luz del cielo rellenaba poco: three.js la divide entre π. Además, desde abajo no rebotaba la luz de la ciudad. Ahora la luz del cielo es más fuerte y desde abajo rebota un color de techo claro.
- **A las 7 de la mañana todo el cielo salía lila.** El lado opuesto al sol mezclaba el azul con el naranja del horizonte. Ahora es un azul claro, con apenas un toque rosado.

## Lo que falta

- **Las torres de la tarde y el velo alto**, cuando el contrato diga la clase de nube ([[v-0002-que-clase-de-nube-hay|v-0002]]).
- **Las sombras de las nubes** sobre la ciudad.
- **La noche**: sin luna ni estrellas.
- **Los edificios** siguen siendo cajas con ventanas pintadas; los toldos verdes se repiten demasiado.
- **El pretil**: un plano liso, sin textura de pared.
