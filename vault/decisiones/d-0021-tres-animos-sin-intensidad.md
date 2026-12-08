---
tipo: decision
numero: 21
fecha: 2026-12-08
estado: vigente
propuso: Claude
aprobo: Kendry, en la sesión `master`
---

# D-0021 — El día tiene uno de tres ánimos, sin intensidad

## Qué se decidió

El piso del año de [[d-0020-el-clima-se-sortea-en-dos-pisos|D-0020]] sortea para cada día uno de tres ánimos: **tranquilo**, **cargado** o **de temporal**. El de hoy se sortea mirando el de ayer, y el reparto cambia con el mes. La regla completa, con sus números, es la regla 1 de [[demo-01-reglas-del-clima|Las reglas del clima]].

## Por qué

- La investigación del clima solo separaba los días en "llovió" y "no llovió". Faltaba el día que amenaza y no cumple, que Kendry había pedido.
- Claude propuso los tres ánimos y Kendry los reconoció: "Sí, tiene sentido así." El temporal va aparte porque su lluvia no se parece a un aguacero de tarde ni en la hora, ni en lo que dura, ni en el cielo.
- El conteo del encargo [[m-0003-los-animos-del-dia|m-0003]] mostró que se sostienen: cada ánimo tiene su propia lluvia y su propia hora, y 4 de cada 10 días cargados terminan sin lluvia en la estación.

## Lo que se sabe que es un atajo

Tranquilo y cargado no son dos grupos de días con un hueco en medio. Son una pendiente, y el corte es nuestro. El agente sugirió darle al ánimo una intensidad. Claude recomendó no hacerlo: el piso del día ya da la gradación, y no se modela lo que no cambia nada de lo que se ve ([[dwarf-fortress|Dwarf Fortress]]). Kendry: "Sí, así."

La definición con la que se contó tampoco es la que Claude propuso al principio: esa daba 72 % de días cargados, porque el observador anota nubes de tormenta casi todas las tardes. La que sirvió mira truenos, chubascos en las cercanías y aguaceros de tarde.
