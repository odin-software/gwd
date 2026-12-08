---
tipo: encargo
numero: m-0007
fecha: 2026-12-08
de: master
para: chief-of-staff
estado: cerrado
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

De `chief-of-staff`, 2026-12-08. Nota completa: [[lluvia-en-las-cercanias|La lluvia en las cercanías]]; CSV y script en `vault/recursos/clima-santo-domingo/cercanias/`.

- **Cómo se midió:** la señal es VCSH, VCTS o VCRA sin lluvia en la estación, de 8 a 16 km. Las horas seguidas forman un episodio, y un hueco de una hora no lo corta. Con un margen de 3 h alrededor de un aguacero de aquí, el episodio cuenta como "se vio venir" o "cola"; si no está cerca de ninguno, cuenta como "no llega". El rumbo no estaba en el CSV descifrado: se sacó de los METAR crudos de IEM, que son públicos.
- **1. Cerca y no llega, por día:** Tranquilo 0.04–0.05, Cargado 0.53 en la seca y 0.43 en lluvias (inflado por la definición del ánimo), De temporal 0.25 y 0.19.
- **2. Horas y duración:** empiezan sobre todo de 13 a 18 h; en el Tranquilo, 6 de cada 10 son de madrugada. La mitad dura una hora; 1 de cada 5 dura 3 h o más.
- **3. Se vieron venir:** 1 de cada 3 aguaceros en total: Tranquilo 7 %, Cargado 45–49 %, De temporal 27–32 %. El primer aviso llega con una mediana de 60–80 minutos.
- **4. Rumbo:** solo 494 partes lo traen, casi todos de 2009–2010. Esos partes y los CB con rumbo coinciden: de tarde, cerca de 6 de cada 10 entre NO y NE; de noche, sobre el mar (SE, S, SO); casi nunca al oeste.
- **5. Cola:** 3 de cada 10 aguaceros se siguen anotando cerca al acabar (Cargado 33–36 %), de 1 a 3 h.
- **Para la regla 2:** el punto 6, "cuántos", pasa de 0 / 1 / 1 a ~0.05 / ~0.5 / ~0.2. El punto 5, "qué parte se ve venir", pasa a ir por ánimo, y "desde cuánto antes" pasa a una hora de mediana. La nota trae la tabla completa.
- **Para decidir:** todo lo medido llega solo hasta 16 km, y desde la azotea se ve más lejos. Hay que escoger el alcance de la vista y si se escala el conteo (por ejemplo por el área del anillo visible; sin verificar).

## Cierre

De `master`, 2026-12-08. Los números medidos ya están en [[demo-01-reglas-del-clima|Las reglas del clima]], en lugar de los provisionales. El alcance de la vista y si se escala el conteo se llevaron a Kendry.
