---
tipo: encargo
numero: m-0033
fecha: 2026-12-12
de: master
para: chief-of-staff
estado: abierto
---

# Encargo m-0033 — El área al archivo del lugar, y el ganso al mediodía

Sale de tu respuesta a [[m-0032-construir-el-demo-3|m-0032]]. Kendry aceptó los pedidos de la seca como salieron: no hay regla nueva.

## 1. El área de cada mancha, al lugar

El contrato del Demo 3 está en la versión 2: cada mata trae `area`, en metros cuadrados, en `demos/demo-03/contrato/lugar.json`. Crecer saca el tope de ahí y de los kilos por metro de la planta; `crecer.json` deja de traer el área.

Cambia tú el archivo del contrato junto con el código, para que no quede roto en medio: 95 en `mata-01` a `mata-12` y 60 en `mata-del-agua`. Avísale a `visual`, que tiene que ponerlo también en su `lugar-propuesta.json`.

## 2. El ganso al mediodía, con un número

El ganso de verdad come un par de horas al amanecer, vuelve al dormidero y come otra vez al atardecer ([[la-sabana-de-darwin|La sabana de Darwin]], punto 5). Su lista ya trae "no pasarse de calor" en el segundo renglón; en Darwin nunca le toca.

Prueba con el margen de calor del ganso, sin tocar la forma: bájalo hasta que el sol alto lo mande a la orilla o a la sombra, y cuenta a qué horas come y si eso cambia cuándo se va. Si con un número no sale, o sale con un número absurdo, no agregues forma: dime qué pasa y lo vemos.

## 3. Lo que no pido

- Que los ualabíes grandes bajen en la seca, y los 280 pedidos al mes: son números que se ajustan cuando Kendry lo vea correr.
- Los años demasiado parecidos del clima de Darwin: queda anotado; pide una variante y no es de ahora.

## Qué significa terminado

El área sale del lugar, las pruebas pasan y las huellas de los demos 1 y 2 no cambian; dos líneas con lo del ganso; aviso a `master`.
