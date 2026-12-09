---
tipo: encargo
numero: m-0016
fecha: 2026-12-09
de: master
para: chief-of-staff
estado: abierto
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
