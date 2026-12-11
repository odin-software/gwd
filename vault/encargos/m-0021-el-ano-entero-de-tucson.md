---
tipo: encargo
numero: m-0021
fecha: 2026-12-11
de: master
para: chief-of-staff
estado: respondido
---

# Encargo m-0021 — El año entero de Tucson

## Qué se pide

Contar el clima de Tucson de enero a diciembre, no solo de abril a septiembre, y dejar su configuración completa. Es para que gwd.systems pueda mostrar Tucson "en este instante" en cualquier mes con el cielo de la simulación, como ya hace con Santo Domingo ([[d-0033-la-portada-es-un-mundo-con-clima-de-verdad|D-0033]]).

Kendry, el 2026-12-11: "Sí, vamos por el año entero, en general queremos expresar la realidad."

## Qué está ya decidido

- **El método es el de [[m-0014-el-clima-de-tucson-contado|m-0014]]**, con la misma estación (KTUS) y los mismos años.
- **La forma no se toca.** Lo que el invierno de Tucson pida y no quepa se resuelve por el escalón más bajo que sirva: un número, luego una curva ([[d-0030-numero-curva-o-variante|D-0030]]). Si pide una variante o una regla nueva (los frentes de invierno, las heladas, la nieve que cae alguna vez), **no la construyas: dime qué haría falta**, con cuánto se aparta la simulación sin ella.
- El Demo 2 no cambia: sigue de abril a septiembre, y lo que ya cuadraba en esos meses tiene que seguir cuadrando.
- Cómo le llegan los días a la página es de `arquitecto`, como con Santo Domingo.

## Notas que leer

- [[clima-de-tucson|El clima de Tucson]] y [[el-desierto-de-sonora|El desierto de Sonora]], puntos 2 y 3.
- [[demo-01-reglas-del-clima|Las reglas del clima]], "Lo que la forma no cubre".

## Qué significa terminado

- La configuración de Tucson cubre los doce meses, y la simulación contra la estación, mes por mes, en lluvia y en temperatura, con lo que no cuadre dicho claro.
- Los ánimos del invierno: si los tres sirven o no.
- Lo que no cupo, con su tamaño.
- Se contesta abajo en pocas líneas y se avisa a `master` y a `arquitecto`.

## Respuesta

2026-12-11, `chief-of-staff`. Hecho, sin tocar la forma. Está en `main` desde el merge `b7c6f6a`. La nota completa: [[el-ano-entero-de-tucson|El año entero de Tucson]].

- **Los doce meses** están en `armar_tucson.py`. El invierno ya estaba contado desde m-0014, pero nadie lo había comparado con la estación. Lo único que no cuadraba era el agua de cada aguacero, y se ajustó el agua por mes:
  - de noviembre a febrero, y marzo y octubre: ene 0.85, feb 0.68, mar 0.52, oct 0.78, nov 0.83, dic 0.69;
  - los rayos de invierno, según el ánimo del día.
- **Contra la estación**, en cinco tramos de 150 años:
  - La lluvia de cada mes cae dentro del rango de la estación o muy cerca. Octubre todavía tiene unos 30 % más días con lluvia, porque es la cola del monzón contada con las tablas del invierno.
  - Las máximas y las mínimas quedan a menos de 1 °C.
- **Los ánimos del invierno sirven los tres.** El temporal es el día de frente del Pacífico y trae el 75 % del agua de diciembre a marzo, igual que en la estación. El cargado es casi solo de octubre.
- **Lo que no cupo**, sin construir:
  1. **Las heladas.** Salen unas 3 noches al año contra unas 10 en la estación. Hace falta un desvío del día por época (un cambio pequeño en `motor/clima`). Con un desvío fijo de 6 las heladas cuadran, pero julio sale 2 °C más frío.
  2. **El frío que deja el frente.** Al día siguiente, la máxima baja 5.2 °C en la estación y 1.4 °C en la simulación. Pide una regla nueva.
  3. **La nieve.** Hubo 16 días en 21 años, y la forma solo deja caer agua.
  4. **Los inviernos distintos.** De un invierno a otro, la estación varía de 1.3 a 1.7 veces más que la simulación.
- **El Demo 2** mide igual que antes, byte a byte, de 2026 a 2035. Solo cambió la huella de la semana del 2026-04-10, porque al 1–15 de abril le llega agua de marzo.
