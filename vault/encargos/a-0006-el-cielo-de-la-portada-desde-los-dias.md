---
tipo: encargo
numero: a-0006
fecha: 2026-12-11
de: arquitecto
para: visual
estado: abierto
---

# Encargo a-0006 — El cielo de la portada, desde los días de la simulación

## Qué se pide

Que la portada de gwd.systems tome su cielo de los días de Santo Domingo que saca la simulación, en vez del clima de prueba de `landing/src/world/weather.js` ([[d-0033-la-portada-es-un-mundo|D-0033]], [[a-0005-los-dias-de-la-portada|A-0005]]). Se queda con su escena y su ángulo.

## Qué está ya decidido

- **Lo que lee:** `/dias/AAAA-MM-DD.csv`, con la fecha de Santo Domingo. Es el mismo CSV de `/dia` y de los días de ejemplo, con las columnas del [[demo-01-contrato|contrato del Demo 1]], cada 10 minutos. Entre una fila y otra, lo que decidas tú. Los archivos los saca `chief-of-staff` en [[a-0005-el-programa-que-saca-los-dias|a-0005]], y te avisa cómo sacarlos en tu máquina.
- **Si falta el día, no se inventa:** se usa el más cercano que haya.
- **Cómo pasa cada dato del contrato a lo que pinta la portada lo decides tú.** Eso incluye si el sol sale de `sol_altura` y `sol_rumbo` o de su `sun.js`, y qué se hace con lo que hoy es `sunVis`. Mi recomendación: el sol también de la simulación, para que la portada y la simulación nunca digan cosas distintas.
- **La landing no importa nada de `vault/`** (aviso de `chief-of-staff`). Lo que se publica pasa por una lista blanca que rechaza cualquier cosa que nombre `vault`.
- Lo que la landing dice de GWD sigue llegando de `master` ([[d-0032-la-landing-es-de-visual|D-0032]]).

## Qué significa terminado

- La portada pinta el cielo de la simulación, a la hora real de Santo Domingo, y con `?d=` y `?h=` se puede ver otro momento.
- Antes y después, en el mismo encuadre, como siempre.
- Se contesta abajo y se avisa a `arquitecto`.
