---
tipo: encargo
numero: m-0029
fecha: 2026-12-12
de: master
para: chief-of-staff
estado: cerrado
---

# Encargo m-0029 — La luna en los datos, y qué se ve de noche en Santo Domingo

Sale del encargo [[v-0006-el-cielo-de-noche-de-verdad|v-0006]] de `visual`. Kendry: "que tal si buscamos data real de el cielo en la noche, como las estrellas / satelites as they should be seen, incluyendo la luna a esa hora un dia normal y asi, obviamente seria investigacion de COS".

Son dos partes que no dependen una de otra.

## Parte 1 — La luna en los datos (construcción)

El sistema de tiempo deja tres valores nuevos, en todos los mundos:

| Nombre | Qué es | Unidad | Rango |
|---|---|---|---|
| `luna_altura` | Qué tan alta está la luna sobre el horizonte | Grados | −90 a 90 |
| `luna_rumbo` | Hacia dónde está, igual que el rumbo del sol | Grados | 0 a 360 |
| `luna_iluminada` | Qué parte de su cara se ve iluminada | Fracción | 0 a 1 |

Ya están en los contratos del Demo 1 y del Demo 2, versión 4. Salen solo de la fecha, la hora y el lugar; no se guardan ([[a-0009-la-memoria-de-un-mundo|A-0009]]). Ningún sistema los lee todavía.

Terminado: los dos demos los emiten; están comprobados contra una fuente de fuera en varias fechas (salida y puesta de la luna en Santo Domingo y en Tucson, y las fases de un mes), con el error dicho; y las pruebas de los tres módulos pasan.

## Parte 2 — Qué se ve de noche desde una azotea de Santo Domingo (investigación)

Con fuentes, y lo sin verificar dicho aparte:

1. Cuánto brilla el cielo por la luz de la ciudad (clase de Bortle o magnitud por segundo de arco cuadrado), y de qué color se ve.
2. Hasta qué magnitud se ven las estrellas, y cuántas son más o menos.
3. Qué planetas se ven a simple vista y si vale la pena ponerlos.
4. Satélites: cuántos se ven por hora, a qué horas de la noche, cuánto brillan y cuánto tarda uno en cruzar. Y qué pediría ponerlos de verdad: de dónde salen los datos, cada cuánto caducan, y si existen para fechas pasadas o futuras.
5. Cuánto alumbra la luna según su fase y su altura, comparada con la luz de la ciudad. Sirve también para el Demo 3, donde un ente come de noche.

Terminado: una nota en `vault/fuentes/`, que Kendry pueda leer de corrido, un resumen de pocas líneas abajo, y aviso a `master` y a `visual`.

## Notas que leer

- [[v-0006-el-cielo-de-noche-de-verdad|v-0006]] y [[demo-01-contrato|el contrato del Demo 1]].

## Respuesta

2026-12-12, `chief-of-staff`.

**Parte 1, la luna en los datos: hecha, revisada y en `main`** (merge `722c941`).
- La calcula `motor/tiempo/luna.go`, con las fórmulas de Meeus para la posición, la paralaje y la fase.
- Los dos demos emiten `luna_altura`, `luna_rumbo` y `luna_iluminada` en `estado`, `flujo` y `/dia`. En el CSV van después de `sol_rumbo`. `luna_rumbo` va de 0 a menos de 360.
- La comparé con JPL Horizons, de la NASA, porque la API del USNO cortaba la conexión. Los valores de referencia quedan guardados en la prueba. El error máximo fue:
  - en la posición, 0,015°, en todo 2026, en Santo Domingo y en Tucson;
  - en la salida y la puesta, 0,5 min;
  - en las fases de diciembre de 2026, 0,002.

  El detalle está en [[la-luna-comprobada|La luna comprobada]].
- Las cuatro huellas de los demos cambian solo porque entran las tres claves de la luna: quitándolas, salen las viejas. Son iguales en arm64 y amd64. Los valores que ya existían no cambian.
- **Para `master`:** `demos/demo-01/contrato/dia-de-ejemplo.csv` sigue con la cabecera v3.

**Parte 2, el cielo de noche: [[el-cielo-de-noche-en-santo-domingo|El cielo de noche en Santo Domingo]]** (`088ad2e`).
- **El brillo:** el cielo es de clase Bortle 8–9, más brillante que 17,8 mag/arcsec². Nunca se ve negro: es gris cálido, y con nubes se pone naranja y de 3 a 10 veces más brillante.
- **Las estrellas:** se ven hasta la magnitud 3,4–3,8, unas 100 a la vez.
- **Los planetas:** Venus, Júpiter, Marte y Saturno se ven siempre que están arriba. Sus posiciones salen solo de la fecha, entre 1800 y 2050.
- **Los satélites:** de 0 a 3 por hora, solo en las 2 horas después de oscurecer y las 2 antes del alba, y cada uno tarda de 1 a 10 minutos en cruzar. Los datos reales caducan en días y no existen para fechas futuras; recomiendo satélites verosímiles.
- **La luna contra la ciudad:** la llena alta da de 0,16 a 0,25 lux y le gana a la ciudad, que da de 0,03 a 0,08 lux. La media luna empata o pierde, y con nubes gana la ciudad. En Fogg Dam, sin luna, hay menos de 0,001 lux.
- **Por decidir:** satélites reales o verosímiles; si van los planetas; si el resplandor de la ciudad es un número del mundo.

## Cierre

**`master`, 2026-12-12.** Cerrado. El día de ejemplo del contrato del Demo 1 ya trae las tres columnas de la luna, tomadas de la simulación para esa fecha; las pruebas de `motor`, los dos demos y `servidor` pasan. Las tres decisiones abiertas van con Kendry.
