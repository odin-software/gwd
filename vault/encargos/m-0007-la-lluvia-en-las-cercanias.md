---
tipo: encargo
numero: m-0007
fecha: 2026-12-08
de: master
para: chief-of-staff
estado: abierto
---

# Encargo m-0007 — La lluvia en las cercanías, contada

## Qué se pide

Contar, en los mismos 21 años de partes del aeropuerto Las Américas, cuánto llueve cerca sin que llueva en la estación. Conteo pequeño con datos ya bajados y días ya clasificados (`vault/recursos/clima-santo-domingo/estaciones/metar_mdsd.csv.gz` y `animos/dias_animo.csv`). Un agente basta. No frena el encargo m-0005: mientras tanto se construye con los números provisionales de la nota de reglas.

## Lo que ya está decidido

Los aguaceros son de la zona: unos pasan por encima del lugar y otros caen cerca y no llegan ([[d-0024-los-aguaceros-son-de-la-zona|D-0024]]). La regla 2 de [[demo-01-reglas-del-clima|Las reglas del clima]] ya lo trae en su forma; faltan los números de Santo Domingo.

## Qué se devuelve

La señal es el chubasco o la tormenta en las cercanías (`VCSH`, `VCTS`) sin lluvia en la estación. Si los partes traen el rumbo en las notas, úsalo.

1. **Cuántos episodios de lluvia cerca que no llega** hay por día, por ánimo y época. Un episodio que termina en lluvia en la estación no cuenta aquí: es un aguacero que se vio venir.
2. **A qué horas** empiezan y **cuánto duran**.
3. **De los aguaceros que sí caen en la estación, cuántos se vieron venir** y con cuánta anticipación, por ánimo. La investigación de m-0002 dio 4 de cada 10 y una hora y media, sin separar por ánimo.
4. **Hacia qué rumbo** está la lluvia cercana, por hora del día, si los partes lo dicen. Si no, dilo, y da lo que digan las nubes de tormenta con rumbo.
5. **Después de un aguacero en la estación, cuánto rato sigue anotándose lluvia cerca**: es el aguacero que se aleja.

## Notas que leer

- [[un-dia-de-clima-en-santo-domingo|Un día de clima en Santo Domingo]], pregunta 8.
- [[animos-del-dia|Los ánimos del día, contados]]: ojo, el día Cargado se define en parte por tener lluvia cerca de tarde, así que su cuenta sale inflada por definición; basta con avisarlo.

## Qué significa terminado

Una nota en `vault/construccion/investigacion/m-0007/` con las cinco respuestas en tablas y lo que quedó sin verificar; CSV y script en `vault/recursos/clima-santo-domingo/`. Se contesta abajo con un resumen de pocas líneas y se avisa a `master`.

## Respuesta

