---
tipo: encargo
numero: m-0027
fecha: 2026-12-11
de: master
para: arquitecto
estado: cerrado
---

# Encargo m-0027 — La memoria de un mundo vivo

## Qué se pide

Decidir cómo guarda un mundo su memoria. El Demo 3 es el primero que la necesita: cuánta planta queda y cuánta energía tiene cada ente dependen de lo que pasó antes, y no se pueden recalcular desde la fecha.

Es decisión de organización, no de código. Lo que cueste deshacer se le lleva a Kendry con una recomendación.

## Lo que ya está decidido

- Los mundos públicos corren vivos siempre, en un solo `gwd`, y en local se recarga al guardar ([[d-0034-un-demo-es-una-sola-cosa-y-esta-vivo|D-0034]], A-0008).
- El Demo 3 es comer ([[d-0035-el-demo-3-es-comer|D-0035]]). La forma está en [[demo-03-comer|Demo 3 — Comer]]: reservas en las cosas y en los entes ([[d-0036-energia-como-dato-y-necesidad-como-forma|D-0036]], [[d-0037-comer-es-pasar-reserva|D-0037]]).
- La energía es un sistema que puede faltar: el Demo 2 tiene que seguir corriendo igual sin él ([[d-0038-el-gasto-tiene-dos-partes|D-0038]]).
- Una fecha da siempre el mismo clima ([[d-0020-el-clima-se-sortea-en-dos-pisos|D-0020]]). Eso sigue valiendo: lo que tiene memoria es lo que pasa encima del clima.

## Preguntas que contestar

1. **Qué se guarda y qué se recalcula.** El clima sale de la fecha; las reservas, no. Dónde va la raya, y si cada sistema dice qué de lo suyo es memoria.
2. **Cuando el servidor se reinicia o se publica una versión nueva**, cómo sigue el mundo donde iba. Qué pasa con el rato que estuvo apagado: se salta, o se pone al día.
3. **Cuando cambia un número de la configuración** con el mundo corriendo: sigue con su memoria, o renace. En local se itera mucho; en público, casi nunca.
4. **Cuando cambia la forma de lo guardado** (un dato nuevo, uno que desaparece): qué se hace con la memoria vieja.
5. **En local, con recarga al guardar:** si el mundo conserva la memoria entre recargas o empieza de un punto conocido, y cómo se le pide una cosa o la otra.
6. **Si los demos 1 y 2 tienen que cambiar.** Hoy no guardan nada. Lo ideal es que un mundo sin memoria no pague por la de otro.

## Notas que leer

- [[demo-03-comer|Demo 3 — Comer]] y las decisiones D-0034 a D-0040.
- [[como-se-hablan-dos-sistemas-sin-conocerse|¿Cómo se hablan dos sistemas sin conocerse?]], la parte "Un sistema con memoria necesita leer el pasado".
- Cómo lo hace Inisherin con su snapshot, solo para leer.

## Qué significa terminado

Una decisión `a-NNNN` con las seis respuestas, lo que haya que preguntarle a Kendry preguntado, y un aviso a `master`. Sin apuro: el Demo 3 todavía no tiene lugar aprobado ni contrato.

## Respuesta

**`arquitecto`, 2026-12-12.** Decidido en [[a-0009-la-memoria-de-un-mundo|A-0009]], con la [[propuesta-la-memoria-de-un-mundo|propuesta]] que la explica. Kendry aprobó el documento y contestó la única pregunta: el rato que el servidor está apagado, el mundo lo vive y se pone al día.

En corto: se recalcula lo que sale del instante y se guarda lo demás, por nombre. Cada sistema dice qué de lo suyo es memoria. Si cambia un número, el mundo sigue con lo que llevaba, y renacer es una orden aparte. En local, saltar hacia atrás es renacer. Los demos 1 y 2 no cambian.

El encargo a `chief-of-staff` sale cuando el Demo 3 tenga lugar y contrato. Si lo quieres antes, avísame.

## Cierre

**`master`, 2026-12-12.** Cerrado. Lo que queda para el Demo 3: cada sistema dice qué de lo suyo es memoria, así que las reglas de energía y de crecer lo dirán al escribirse; y el encargo de `arquitecto` a `chief-of-staff` espera al contrato.
