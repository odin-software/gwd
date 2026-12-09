---
tipo: decision
numero: 30
fecha: 2026-12-09
estado: vigente
propuso: Kendry (que lo que cambia sea un dato, y que la configuración pueda escoger el algoritmo); Claude (el orden de tres escalones)
aprobo: Kendry, en la sesión `master`
---

# D-0030 — Número, curva o variante: cómo se resuelve lo que cambia entre mundos

Afina [[d-0022-la-forma-es-del-sistema-los-numeros-del-mundo|D-0022]] (la forma es del sistema; los números, del mundo).

## Qué se decidió

Cuando una regla no alcanza para un mundo, se resuelve por el escalón más bajo que sirva:

1. **Un número** en la configuración.
2. **Una curva o una tabla:** el mismo número, según la hora, el mes, el ánimo o lo que haga falta.
3. **Otra manera de hacer la regla, que la configuración escoge**, con sus propios números. Solo cuando la forma de verdad es otra: nieve en vez de agua, decidir con una red en vez de con una lista.

Se sube un escalón solo cuando el anterior no alcanza. No se mete en el código una suposición que podría ser un dato.

**Primer caso:** lo que enfría un aguacero es una curva por hora del día, que trae cada mundo (regla 4, punto 5 de [[demo-01-reglas-del-clima|Las reglas del clima]]).

## Por qué

Con la mínima y la máxima de un día seco ([[d-0028-lo-que-tucson-le-cambio-al-clima|D-0028]]), las noches con aguacero salían frías. `chief-of-staff` midió ([[m-0018-cuanto-enfria-un-aguacero-de-noche|m-0018]]) que un aguacero enfría mucho de tarde y casi nada de noche, en las dos estaciones, y propuso una fórmula: que el corte dependa de lo caliente que va el día. Claude la recomendó. Kendry no:

> "Pero es que no quiero que si es una cuestión de cómo funciona en un lado en particular, cambiemos tanto la regla. Entiendo que por ejemplo lo que debería pasar es que lo que enfríe un aguacero sea un dato más. Me voy un poco más allá de que por ejemplo, un dato / configuración sea el tipo de algoritmo que se aplicará para algo y también los valores / variables que correspondan, ¿tiene sentido eso?"

Claude cambió de recomendación. La fórmula metía una suposición en el código; la curva no supone nada, y además deja salir el escalón de 1.5 a 2 °C de las noches de Tucson, que la fórmula perdía. El viento ya trae su curva por hora.

Sobre escoger el algoritmo desde la configuración: tiene sentido, y Kendry ya lo había dicho de otra forma con el ente que maneja usando la red pequeña ([[d-0027-se-llama-ente|D-0027]]). El riesgo que vio Claude es que cada diferencia entre mundos termine siendo un algoritmo nuevo, cada uno código que mantener, hasta no poder decir qué es "el sistema de clima". De ahí el orden. Kendry: "Sí, dejémoslo así. Anótalo."

## Qué sigue

- Cómo se enchufan las variantes en el código es de `arquitecto`.
- La curva del aguacero la construye `chief-of-staff`: encargo [[m-0019-el-corte-del-aguacero-por-hora|m-0019]].
