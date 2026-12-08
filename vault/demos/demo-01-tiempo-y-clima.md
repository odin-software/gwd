---
tipo: demo
numero: 1
fecha: 2026-11-29
estado: definición aprobada por Kendry el 2026-11-29
define: master
---

# Demo 1 — Tiempo y clima de Santo Domingo

El primer demo de GWD ([[d-0010-el-primer-demo-es-tiempo-y-clima|D-0010]]). Esta nota es su definición: dice qué es y qué tiene que cumplir. Cómo se ve lo decide la sesión `visual`; cómo se construye, `chief-of-staff`.

## Qué es

Un paisaje fijo de Santo Domingo por el que pasan las horas, los días y el año. No hay gente ni animales. Solo el tiempo y el clima.

## Para qué lo hacemos

Lo que queremos aprender, en orden de importancia:

1. **Qué deja un sistema en el lugar común.** Es la primera vez que lo definimos de verdad. Ver [[como-se-hablan-dos-sistemas-sin-conocerse|¿cómo se hablan dos sistemas sin conocerse?]]
2. **Si "creíble" se puede juzgar mirando.** Kendry conoce Santo Domingo.
3. **Cómo trabajan juntas las tres sesiones.** Es también una prueba de la forma de trabajar; si nos trabamos, la cambiamos.

## Son dos sistemas, no uno

Al definirlo apareció algo: tiempo y clima son dos [[sistema|sistemas]] distintos.

- **Tiempo** es el que de verdad se sostiene solo. Lleva la fecha y la hora, y sabe dónde está el sol.
- **Clima** necesita al tiempo: no puede saber si toca la época de lluvias sin saber qué mes es.

Así que este demo ya trae la primera relación entre dos sistemas, en su forma más pequeña: el clima lee lo que el tiempo deja, y el tiempo no sabe que el clima existe.

**Desde el 8 de diciembre de 2026 son tres.** Se sumó **mojarse**: lee la lluvia, el sol y el viento, y deja qué tan mojado está el lugar. El clima no sabe que existe ([[d-0019-mojado-es-un-dato-de-cada-cosa|D-0019]]). El contrato trae `mojado` desde su versión 2.

## Lo que cada sistema deja en el lugar común

Esta es la parte que más le importa al motor. Es la lista de datos que cualquier otro sistema podrá leer después, sin que tiempo ni clima sepan quién los lee.

**Tiempo deja:**

| Dato | Qué es |
|---|---|
| Momento | La fecha y la hora |
| Sol | Qué tan alto está el sol; de ahí sale cuánta luz hay |

**Clima deja:**

| Dato | Qué es |
|---|---|
| Lluvia | Si llueve ahora, y con qué fuerza |
| Nubes | Qué tan cubierto está el cielo |
| Temperatura | Los grados que hace |
| Viento | Su fuerza y de dónde viene |

Son seis datos, a propósito pocos. Tarn Adams: no modelar lo que no cambia nada de lo que se ve ([[dwarf-fortress|Dwarf Fortress]]). La humedad quedó fuera por eso: en Santo Domingo casi no cambia.

## Lo que tiene que poder notarse

Esto es lo que recibe `visual`. Dice qué debe poder distinguir alguien que mira, no cómo se dibuja.

- Qué hora es, más o menos: madrugada, mañana, mediodía, tarde, noche.
- En qué época del año se está: la seca o la de lluvias.
- Si llueve, y si es una llovizna o un aguacero.
- Si el cielo está despejado o cubierto.
- Si hay viento.

La temperatura es un dato del clima pero casi no se ve. Si debe notarse, y cómo, es pregunta para `visual`.

## En qué se basa

En los promedios de treinta años de la estación de Santo Domingo: [[clima-de-santo-domingo|El clima de Santo Domingo]]. Lo principal:

- Las estaciones se notan por la lluvia, no por el frío ni por la duración del día.
- De diciembre a abril llueve menos; de mayo a noviembre, más. Llueve todo el año.
- La temperatura cambia más entre el día y la noche que entre enero y agosto.

Falta lo que hace creíble un día: a qué hora llueve, cuánto dura un aguacero, si los días de lluvia vienen juntos. Eso se investiga antes de construir.

## Lo que entra como decorado

Agregado el 29 de noviembre de 2026, a pedido de `visual` ([[v-0001-plantas-como-decorado|encargo v-0001]]). Kendry lo aprobó en esa sesión: "Sí, decorado."

- **Las plantas**: árboles y palmas que se mueven con el viento. No crecen ni cambian con las estaciones.

Son [[decorado|decorado]], no un sistema: se mueven con el viento que deja el clima y no tienen nada propio que recordar.

## Lo que queda fuera

- Gente y animales.
- Plantas que crecen, florecen o cambian con el año. Eso sería un sistema, y un demo posterior.
- Huracanes y tormentas grandes.
- El mar.
- Cambiar de lugar o de ciudad.
- El sonido.

Cada una puede ser un demo posterior. Este es el más pequeño que sirve.

## Cómo sabremos que salió bien

Con la vara de [[d-0004-creible-y-vivo-no-en-balance|D-0004]]:

- **Creíble.** Kendry mira un día de febrero y uno de agosto y los reconoce. Y la lluvia de un año simulado, sumada por mes, se parece a la de los promedios reales.
- **Vivo.** Dos años seguidos no salen iguales.

Y con la de [[d-0009-un-demo-es-un-taller|D-0009]], por ser un taller:

- Se puede adelantar el tiempo y saltar a una fecha, para ver cualquier momento del año sin esperar.

## Lo que Kendry contestó

Kendry leyó el borrador y aprobó la definición: "Sí a las tres recomendaciones, ya leí el borrador. Todo bien." Las tres preguntas quedaron así:

1. **Ritmo:** el sistema funciona a cualquier ritmo; el demo arranca a la hora real de Santo Domingo; en el taller se puede acelerar.
2. **Los seis datos** se quedan como están.
3. **Los huracanes** quedan fuera de este demo y serían uno aparte.

## Las preguntas, como se plantearon

1. **¿A qué ritmo corre el tiempo?** Dos formas, y pueden convivir:
   - A la hora real de Santo Domingo: miras la pieza y es la hora que es allá.
   - Acelerado, como en Inisherin, donde un día dura minutos.

   Recomendación de Claude: que el sistema funcione a cualquier ritmo, que el demo arranque a la hora real, y que en el taller se pueda acelerar.

2. **¿Los seis datos son los correctos?** ¿Falta algo que para ti sea parte del clima de Santo Domingo, o sobra alguno?

3. **¿Los huracanes se quedan fuera de este primer demo?** Claude recomienda que sí, y que sean un demo aparte.
