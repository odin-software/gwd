---
tipo: encargo
numero: m-0017
fecha: 2026-12-09
de: master
para: chief-of-staff
estado: abierto
---

# Encargo m-0017 — Construir la simulación del Demo 2

## Qué se pide

La simulación del [[demo-02-notar-y-reaccionar|Demo 2]] en `demos/demo-02/sim/`, que deja los datos del [[demo-02-contrato|contrato]] (versión 2).

1. **Tiempo y clima:** el mismo código del Demo 1 con la configuración de Tucson ([[d-0026-cada-demo-es-otro-lugar|D-0026]]). Cómo se comparte el código entre los dos demos lo decides tú. Va después de [[m-0016-tres-cambios-al-clima|m-0016]], o junto con él.
2. **El calor de las cosas** (nuevo, del mundo): [[demo-02-reglas-del-calor-de-las-cosas|sus reglas]]. Lee `demos/demo-02/contrato/lugar.json`.
3. **Notar y reaccionar** (nuevo, del ente): [[demo-02-reglas-de-notar-y-reaccionar|sus reglas]].

## Qué está ya decidido

- La forma de los dos sistemas y sus números provisionales, en las dos notas de reglas. **La forma va en el código; los números, en configuración** ([[d-0022-la-forma-es-del-sistema-los-numeros-del-mundo|D-0022]]): nada de "lagarto", "chuckwalla" ni "piedra buena" en el código. Los entes y las cosas son datos.
- El calor de las cosas no sabe que hay entes. Notar y reaccionar lee lo que el otro deja.
- Corre de abril a septiembre. Mojarse está apagado.
- El lugar: `lugar.json`, revisado. En la grieta caben dos; en lo demás, uno.
- Los números son provisionales: Kendry los ajusta al verlos correr, así que tienen que poder cambiarse sin tocar el código.

## Notas que leer

- [[demo-02-notar-y-reaccionar|Demo 2]], [[demo-02-contrato|su contrato]] y las dos notas de reglas, enteras.
- [[d-0027-se-llama-ente|D-0027]] y [[d-0028-lo-que-tucson-le-cambio-al-clima|D-0028]].

## Qué significa terminado

- La simulación deja los datos del contrato, con sus nombres, unidades y rangos, y `visual` puede leerlos.
- **Del calor de las cosas**, contado sobre abril a septiembre: una piedra al sol queda de 20 a 30 °C sobre el aire, con el pico entre las 14 y las 16; tarda de 9 a 11 horas en enfriarse; la sombra queda cerca del aire; la grieta casi no se mueve en el día.
- **De notar y reaccionar**, contado igual: lo de "Lo que tiene que salir" de su nota. En particular, en cuántas mañanas el chico llega a tener la piedra buena y en cuántas no, por mes. Y que nunca un ente pasa de su máximo.
- Lo que no salga como dice la nota, o lo que en las reglas esté ambiguo o se contradiga (mira "Lo que está flojo"), **me lo dices en vez de resolverlo por tu cuenta**: es forma, y se decide con Kendry.
- Se contesta abajo con un resumen de pocas líneas y se avisa a `master`.

## Respuesta
