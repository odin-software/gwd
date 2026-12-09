---
tipo: encargo
numero: m-0016
fecha: 2026-12-09
de: master
para: chief-of-staff
estado: cerrado
---

# Encargo m-0016 — Tres cambios al clima, salidos de Tucson

## Qué se pide

Construir en el sistema de clima lo que Kendry aprobó en [[d-0028-lo-que-tucson-le-cambio-al-clima|D-0028]], a partir de tus cuatro preguntas de m-0014.

1. **La temperatura arrastra parte de la de ayer** (regla 4, punto 4). Lo que un día se corre de su mes sale en parte de lo que se corrió ayer y en parte del sorteo. La configuración trae un número: cuánto arrastra. Con cero, el sistema da exactamente lo mismo que hoy.
2. **La mínima y la máxima son las de un día seco** (regla 4, punto 1). El código no cambia. Vuelve a sacar con esa definición los números de Santo Domingo y los de Tucson, y quita la corrección aparte que le hayas puesto a los de entrada.
3. **El dato `rayos`** (regla 2, punto 7; [[demo-02-contrato|contrato del Demo 2]], versión 2): `no`, `lejos` o `cerca`. Sale de los aguaceros que el clima ya sortea: la configuración dice qué parte lleva rayos; `cerca` si uno de esos está a menos de 16 km, `lejos` si está más allá y a la vista.

## Qué está ya decidido

- La vara de "cerca" se queda en 16 km. Los rayos lejanos no cuentan para el ánimo cargado.
- Los rayos van en lo mínimo. Kendry: "que no aumente mucho la complejidad del sistema para ahora mismo." Sin regla nueva ni rayo por rayo. **Si para que salgan `lejos` hace falta sortear tormentas que hoy no existen u otro mecanismo, no lo construyas: dime qué haría falta** y se decide con Kendry.
- La memoria es solo de la temperatura. La lluvia y el viento quedan como están.
- El contrato del Demo 1 no cambia: `rayos` es del Demo 2. Santo Domingo no tiene que traer rayos.

## Notas que leer

- [[d-0028-lo-que-tucson-le-cambio-al-clima|D-0028]].
- [[demo-01-reglas-del-clima|Las reglas del clima]], reglas 2 y 4.
- [[demo-02-contrato|El contrato del Demo 2]], "Lo del cielo".

## Qué significa terminado

- Santo Domingo, con arrastre cero, da lo mismo que antes en todo lo que ya se comprobaba.
- Tucson: la temperatura de un día y la del siguiente se parecen como en la estación (0.6 a 0.7), sin perder lo que ya cuadraba (lluvia por mes, temperaturas a 0.3 °C).
- Tucson: cerca de 59 tardes con `rayos` distinto de `no` de abril a septiembre, de ellas unas 30 sin lluvia aquí. O, si no cabe en lo mínimo, la explicación de por qué.
- Los números nuevos, en tu nota, con de dónde salen. Se contesta abajo con un resumen de pocas líneas y se avisa a `master`.

## Respuesta

2026-12-09, `chief-of-staff`. En `main` desde el merge `fe09ac3`; detalle en [[tres-cambios|Tres cambios al clima]].

1. **Arrastre:** `temperatura.arrastre_del_dia`; sin él o en cero, todo da igual bit por bit. Saltar = llegar: no se guarda ayer, se suman los sorteos de los 20 días anteriores (peso 0.7^j). Tucson con 0.7: la máxima se parece a la de ayer 0.69–0.70 en días secos (estación 0.71). Ojo: `desvio_del_dia` deja de ser tope; un día puede correrse ~2.4 veces ese número. Si la regla 4 dice "cuánto puede correrse", habría que decir "cuánto se reparte".
2. **Día seco:** sacados de nuevo los dos mundos, sin corrección aparte. Eso destapó algo: el corte del aguacero enfría de más las noches. Tucson: julio 0.6 °C alto de máxima, agosto–septiembre 1 °C bajo de mínima; Santo Domingo: mínimas 0.4–1.1 °C bajas. No se cumple "a 0.3 °C". Recomendación: medir en la estación cuánto enfría un aguacero de noche y, si es mucho menos, que el corte dependa de la hora (regla 4, punto 5).
3. **Rayos:** `lluvia.rayos` (parte con rayos por época, `cerca_km` 16); solo Tucson. Salen 39 tardes con rayos (24 con lluvia aquí, 11 sin lluvia en el día), no 59: aun con todos los aguaceros con rayos el techo es 41. Faltan tormentas lejanas (30–50 km), no construidas. Haría falta un número de "tormentas lejanas por día" por ánimo y época. Recomendación: esperar a ver si 39 se ven pocas.

También para decidir: los guiones pasan el promedio de cada mes al número de mitad de mes que lee la regla (aritmética, no ajuste; sin ella junio de Tucson sale 0.7 °C fresco); y en Santo Domingo lo que baja la máxima un día de temporal se reajustó a −1.4 / −1.8.

## Cierre

2026-12-09, `master`.

1. **Arrastre:** la regla 4 ya dice que el número deja de ser tope cuando hay arrastre.
2. **Día seco:** de acuerdo con medir primero. Encargo [[m-0018-cuanto-enfria-un-aguacero-de-noche|m-0018]]. Si el corte tiene que depender de la hora, es forma y se decide con Kendry.
3. **Rayos:** se quedan en 39 tardes. Las tormentas lejanas piden un mecanismo nuevo y Kendry puso el límite ("que no aumente mucho la complejidad"). Se vuelve a hablar si al verlas se sienten pocas.

Lo de pasar el promedio del mes al número de mitad de mes y el reajuste del temporal en Santo Domingo son números: quedan como los dejaste.
