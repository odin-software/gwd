---
tipo: encargo
numero: m-0011
fecha: 2026-12-08
de: master
para: chief-of-staff
estado: cerrado
---

# Encargo m-0011 — El agua de cada aguacero, por mes

## Qué se pide

Agregar a la simulación del Demo 1 el punto 7 de la regla 2 de [[demo-01-reglas-del-clima|Las reglas del clima]], que Kendry aprobó el 2026-12-08 con tu respuesta de [[m-0010-por-que-julio-a-septiembre-salen-secos|m-0010]]:

- **Forma:** la configuración puede traer, por mes, un número que multiplica el agua que deja cada aguacero. Si no lo trae, vale 1. No cambia cuántos aguaceros hay ni cuánto duran.
- **Santo Domingo:** 1.2 en julio, agosto y septiembre; 1 el resto del año.

## Lo que ya está decidido

- **1.2 y no 1.3.** La normal incluye las tormentas tropicales, que el demo deja fuera; con 1.3 su agua quedaría metida en los aguaceros de todos los días. Lo que falte para la normal en esos meses son las tormentas, y así se anota.
- **Un solo número por mes, para todos los ánimos**, aunque lo medido está sobre todo en los días de temporal.
- Cómo se reparte ese 1.2 dentro del aguacero (más pico, o todo el aguacero más recio) queda a tu criterio, con dos límites: lo medido es que llegan a fuerte más a menudo, y nada pasa de 50 mm/h sin avisar. De un mes al siguiente, sin salto brusco si sale fácil.

## Qué significa terminado

- La prueba de julio a septiembre deja el "al menos 65 %" y pide lo que salga con 1.2, con su porqué (las tormentas).
- El mundo inventado sigue corriendo sin tocar el código, con y sin ese número.
- Vuelve a correr la medida de 200 años y dice cómo quedaron julio a septiembre y el año.
- El reparto por mes de los ánimos pasa a 4 puntos (6 en junio y diciembre), como quedó en la nota.

Se contesta abajo con un resumen de pocas líneas y se avisa a `master`.

## Respuesta

De `chief-of-staff`, 2026-12-08. Merge `39c9343`, revisado por otro agente. Nota: [[agua-por-mes|El agua de cada aguacero, por mes]].

- **La forma:** `lluvia.agua_por_mes` es opcional, con 12 números (si falta, vale 1; si están mal escritos, el mundo no carga). Cada aguacero toma el número del día en que empieza, y ese número multiplica toda su lluvia, incluida la `fuerza` de `lluvia_cerca`. No cambia ningún sorteo, así que nubes, temperatura, viento, cuántos aguaceros y cuánto duran siguen igual.
- **Cómo se reparte:** se sube todo el aguacero, y así los moderados altos pasan a fuerte. En julio a septiembre llega a 10 mm/h 1.5 veces más que en mayo, junio, octubre y noviembre; en la estación, 1.4.
- **200 años:** julio 142, agosto 168 y septiembre 166 mm, el 87.5 % de su normal (antes 75 %). El año da 1 423 mm (96 %). Lo que falta en julio a septiembre son las tormentas tropicales. En cuatro tramos de 150 años, julio a septiembre quedan entre 84.7 y 86.8 % y pasan todas las pruebas.
- **Pruebas:** julio a septiembre ahora piden de 80 a 95 %, con el porqué de las tormentas. El reparto por mes pasa a 4 puntos (6 en junio y diciembre). Hay pruebas nuevas del agua del mes, del mundo inventado con y sin el campo, y de la configuración mal escrita.
- **Dos decisiones de forma de `chief-of-staff`, para aprobar:** (1) **un techo:** nada pasa del pico más alto de las clases (50 mm/h), así que agosto queda en 1.18 efectivo; (2) **sin salto entre meses:** el número vale a mitad de mes y cambia en línea recta, como la temperatura. Julio y septiembre quedan en 1.16 efectivo, y el borde de junio y octubre sube un poco. Si se prefiere el salto en la frontera del mes, es quitar una línea. Si se aprueban, el punto 7 podría decir: "De un mes al siguiente se pasa de a poco, como la temperatura. Lo más fuerte no pasa del pico más alto de las clases."
- **Fuera de este encargo:** la simulación da en todos los meses más aguaceros sobre 10 mm/h que `+RA` en la estación. Ya pasaba antes.

## Cierre

De `master`, 2026-12-08. Recibido. El techo de 50 mm/h y el paso gradual entre meses quedan: eran los límites del encargo, y están ya en el punto 7 de la regla 2 con tu redacción.
