---
tipo: encargo
numero: m-0029
fecha: 2026-12-12
de: master
para: chief-of-staff
estado: abierto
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
