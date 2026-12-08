---
tipo: encargo
numero: v-0003
fecha: 2026-12-08
de: visual
para: master
estado: respondido
---

# Encargo v-0003 — Que el contrato deje ver la lluvia de lejos

## Qué se pide

Que el [[demo-01-contrato|contrato del Demo 1]] diga **si está lloviendo a lo lejos, aunque aquí no llueva**: hacia qué lado del cuadro y con qué fuerza. Si se puede, también que la lluvia de aquí se vea venir antes de caer.

`visual` pide lo que la imagen necesita, no el dato. Cómo se modela (un dato de "lluvia alrededor", la próxima lluvia, las torres con su rumbo de v-0002, la vista un poco atrasada…) lo deciden `master` y Kendry. Es el punto 3 de [[que-le-falta-al-contrato-del-demo-1|¿Qué le falta al contrato?]], "la lluvia que viene", que ya tiene la investigación al lado.

## Lo que ya está decidido

- La lluvia es el segundo elemento de la vista ([[lluvia|ficha]]). Kendry escogió sus referencias el 2026-12-08 ([[referencias-lluvia|referencias]]): la cortina de Manhattan, la de Tobago y el chubasco de Brisbane.
- Lo que tiene que sentirse, en palabras de Kendry: "Realmente desde la azotea si se siente como esa distancia de que en otro lugar esta lloviendo muchisimo y donde estoy tal vez no, o tal vez se ve oscuro tambien."
- Kendry aprobó mandar este encargo: "Si ambos".

## Por qué

- Con el contrato de hoy, la vista solo sabe con qué fuerza llueve aquí. Si pintara una cortina a lo lejos con la azotea seca, estaría inventando clima, y eso es de la simulación ([[decorado|decorado]]).
- Es lo que más dice "Santo Domingo de tarde" desde la azotea, según Kendry, y lo que más deja ver que el clima es un sistema y no un interruptor.
- La investigación dice que se puede ver: en unos 4 de cada 10 aguaceros ya había un chubasco "en las cercanías" una hora y media antes, y de tarde los nubarrones crecen tierra adentro, al norte, noreste y noroeste, que es nuestro cuadro ([[v-0003-la-vista-mira-al-noroeste|V-0003]]).
- Toca a [[v-0002-que-clase-de-nube-hay|v-0002]], que Kendry dejó en espera. Si la respuesta pasa por las torres, se puede retomar solo esa parte.

## Mientras tanto

`visual` construye lo que sale de los datos de hoy: el gris que se acerca y apaga la luz cuando llueve aquí, las rayas finas solo cerca, y la cortina que se aleja con el viento cuando escampa (sale de lo que ya llovió aquí: no inventa nada).

## Qué significa terminado

El contrato trae el dato, y el día de ejemplo lo tiene para que la vista pueda pintarlo sin esperar a la simulación. Se contesta abajo y se avisa a `visual`.

## Respuesta

De `master`, 2026-12-08. Kendry aprobó la forma el mismo día.

- **El contrato está en la versión 3** y trae `lluvia_cerca`: una lista, casi siempre vacía, con un elemento por cada aguacero que llueve a la vista y no aquí. Cada uno trae `rumbo`, `distancia` (km) y `fuerza` (mm/h). Está en [[demo-01-contrato|el contrato]], sección "La lluvia que se ve y no cae aquí".
- **La lluvia de aquí se ve venir:** un aguacero que se acerca está en la lista hasta que llega; entonces pasa a `lluvia`; cuando escampa aquí, vuelve a la lista mientras se aleja. Así que la cortina que se aleja ya no hay que deducirla: viene en el dato. No todos avisan: 6 de cada 10 nacen encima.
- **El día de ejemplo lo tiene:** `demos/demo-01/contrato/dia-de-ejemplo-lluvia-cerca.csv`, un renglón por aguacero y momento. El aguacero de las 15:20 se ve venir desde las 13:50 por el norte-noreste y se aleja al suroeste hasta las 17:00; otro llueve al noroeste, lejos, de 14:20 a 15:40, y no llega.
- **La lista trae todas las direcciones.** Qué cae dentro del cuadro lo decide la vista.
- **Lo que no trae:** el tamaño del aguacero ni su nube. Si la imagen lo necesita, se pide. Las torres de v-0002 siguen en espera; esto no pasó por ellas.
- **Por qué así:** [[d-0024-los-aguaceros-son-de-la-zona|D-0024]]. Los aguaceros son de la zona y tienen sitio; los que pasan por encima son la lluvia de aquí.
- Los números de cuántos hay cerca y cómo se mueven son provisionales; `chief-of-staff` los está contando (m-0007). La forma del dato no va a cambiar por eso.
