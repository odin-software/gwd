---
tipo: reglas
demo: 1
fecha: 2026-12-08
duena: master
estado: en construcción (una regla aprobada)
---

# Demo 1 — Las reglas del clima

Las reglas con las que el sistema de clima del [[demo-01-tiempo-y-clima|Demo 1]] produce sus datos del [[demo-01-contrato|contrato]]. Se aprueban una por una con Kendry. Es lo que lee `chief-of-staff` para construir.

El clima se sortea en dos pisos ([[d-0020-el-clima-se-sortea-en-dos-pisos|D-0020]]): el del año decide el ánimo de cada día; el del día, qué cae aquí.

## Regla 1 — El piso del año: el ánimo de cada día

Aprobada por Kendry el 2026-12-08 ([[d-0021-tres-animos-sin-intensidad|D-0021]]). Los números salen del conteo del encargo [[m-0003-los-animos-del-dia|m-0003]]: 7 022 días de partes del aeropuerto Las Américas, 2005–2025 ([[animos-del-dia|informe]]).

**1. Cada día tiene un ánimo, de tres.**

| Ánimo | Cómo es el día | Qué puede caer aquí (lo decide el piso del día) |
|---|---|---|
| Tranquilo | Cúmulos sueltos que crecen a media mañana y se deshacen de tarde. | Casi siempre nada. Llueve 1 de cada 6 días: corto, flojo y más de noche que de tarde. |
| Cargado | De tarde hay tormentas cerca. | Llueve 6 de cada 10 días, de tarde. Los otros 4 amenaza y no cumple. |
| De temporal | Gris desde temprano. | Llueve 8 o 9 de cada 10 días: largo y a cualquier hora. |

El ánimo no lleva intensidad: es uno de los tres y nada más.

**2. El reparto cambia con el mes.** Parte de los días de cada ánimo:

| Mes | Tranquilo | Cargado | De temporal |
|---|---|---|---|
| ene | 67 % | 24 % | 9 % |
| feb | 64 % | 26 % | 10 % |
| mar | 70 % | 21 % | 9 % |
| abr | 60 % | 29 % | 11 % |
| may | 56 % | 28 % | 16 % |
| jun | 61 % | 28 % | 11 % |
| jul | 49 % | 45 % | 7 % |
| ago | 44 % | 46 % | 10 % |
| sep | 40 % | 49 % | 10 % |
| oct | 37 % | 50 % | 13 % |
| nov | 46 % | 42 % | 12 % |
| dic | 58 % | 34 % | 8 % |

**3. El ánimo de hoy se sortea mirando el de ayer.** Cuántas veces más (o menos) probable es cada ánimo de hoy que su parte del mes, según el de ayer. Sale de dividir la tabla medida de qué ánimo sigue a cuál entre el reparto de la época.

Época seca (diciembre a abril):

| Ayer \ Hoy | Tranquilo | Cargado | De temporal |
|---|---|---|---|
| Tranquilo | ×1.13 | ×0.78 | ×0.78 |
| Cargado | ×0.81 | ×1.48 | ×0.89 |
| De temporal | ×0.70 | ×1.11 | ×2.89 |

Época de lluvias (mayo a noviembre):

| Ayer \ Hoy | Tranquilo | Cargado | De temporal |
|---|---|---|---|
| Tranquilo | ×1.30 | ×0.80 | ×0.55 |
| Cargado | ×0.77 | ×1.32 | ×0.91 |
| De temporal | ×0.74 | ×0.71 | ×3.27 |

La probabilidad de cada ánimo para hoy es su parte del mes por el número de la tabla, y las tres se ajustan para que sumen 1. Esta forma de juntar las dos tablas la propuso Claude; no la midió nadie.

**4. El sorteo sale del año.** Con el año como semilla se decide de una vez el ánimo de sus 365 o 366 días, en orden. El 1 de enero mira al 31 de diciembre del año anterior, que sale del sorteo de ese año. Una misma fecha del mismo año da siempre el mismo ánimo.

### Cómo se comprueba

Sorteando muchos años (cien o más), tiene que salir:

- el reparto de cada mes, a menos de 3 puntos de la tabla del punto 2;
- que un día cargado siga a otro cerca del 40 % en la seca y del 54 % en lluvias, y un día tranquilo a otro cerca del 72 % y del 61 %;
- que el temporal casi siempre dure un día: racha media de 1.3 días en la seca y 1.5 en lluvias.

Si juntar las tablas como en el punto 3 no da eso, se le avisa a `master`.

### Lo que se dejó fuera

- **Una intensidad del ánimo.** Tranquilo y cargado son los dos lados de una pendiente, no dos cajas; uno de cada cuatro días medidos queda dudoso. Se deja así porque el piso del día ya da la gradación. Si los días cargados se sienten todos iguales, se revisa.
- **Que un año entero venga más seco o más lluvioso** (la regla candidata R2 de la investigación). Solo se nota mirando varios años.
- **Las torres lejanas en días tranquilos.** Uno de cada diez días de lluvias tiene nubes de tormenta anotadas tierra adentro y nada más. Es asunto de `visual` y va con el encargo [[v-0002-que-clase-de-nube-hay|v-0002]], en espera.

### Lo que hay que saber de los números

Son del aeropuerto, junto al mar y 22 km al este de la ciudad. En la ciudad los días cargados podrían llover algo más; no hay datos por hora de la ciudad para corregirlo.

## Regla 2 — El piso del día

Por definir.
