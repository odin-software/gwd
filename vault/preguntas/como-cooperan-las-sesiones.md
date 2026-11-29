---
tipo: pregunta
fecha: 2026-11-29
estado: decidida en d-0014
planteo: Kendry
---

# ¿Cómo cooperan las sesiones sin pisarse?

## La pregunta

Kendry, al aprobar que se abra `chief-of-staff`:

> "¿Cómo haríamos para que no se pisen, COS y visual? O mejor aún, ¿cómo pueden cooperar bien?"

Las tres pestañas trabajan en la misma carpeta y en la misma rama. [[d-0011-cada-sesion-tiene-su-oficio|D-0011]] dice qué hace cada una; no dice cómo conviven.

## Dónde se pueden pisar

1. **En el código del demo.** Kendry quiere afinar lo visual de ida y vuelta, sin esperar. Si la imagen la construyen los agentes del chief of staff, cada ajuste tendría que pasar por ellos, que es justo la espera que él no quiere. Si `visual` toca el mismo código que ellos construyen, se pisan.
2. **En las notas que todas escriben**: la bitácora del día, `inicio.md`, la numeración de decisiones y de encargos. En Inisherin, el 26 de noviembre de 2026, tres agentes tomaron el mismo número de entrada a la vez.
3. **En los commits.** Una sesión que guarda "todo lo que cambió" se lleva también lo que otra tenía a medias.

## La propuesta de Claude

Un principio y cuatro reglas.

**El principio: cada cosa tiene un solo dueño, y las sesiones se encuentran en un contrato.** Es la misma idea que estamos poniendo en el motor: los sistemas no se llaman entre sí, se encuentran en un lugar común.

### 1. El contrato entre la simulación y la imagen son los seis datos

El [[demo-01-tiempo-y-clima|Demo 1]] define seis datos: momento, sol, lluvia, nubes, temperatura y viento.

- `chief-of-staff` construye la **simulación**: lo que produce esos seis datos.
- `visual` construye la **vista**: lo que los lee y los pinta.
- `master` es dueña del **contrato**: los nombres, las unidades y los rangos de los seis datos. Quien necesite cambiarlo se lo pide a `master`.

Con esto ninguna espera a la otra. `visual` puede pintar desde el primer día con datos de ejemplo, como un día de agosto grabado en un archivo, y afinar la imagen con Kendry. `chief-of-staff` construye la simulación por su lado. Cuando las dos partes existen, se conectan sin cambiar nada, porque las dos respetan el mismo contrato.

Es también la lección de Ocity e Inisherin, la simulación separada de la vista ([[metro-y-ocity|Metro y Ocity]]), y cumple "lo que ves es lo que simulas": la vista solo puede pintar lo que está en el contrato.

### 2. Cada carpeta tiene una sola dueña

| Carpeta | Dueña |
|---|---|
| `vault/vision/`, `conceptos/`, `decisiones/`, `preguntas/`, `demos/`, `inicio.md` | `master` |
| `vault/visual/` y la vista de cada demo | `visual` |
| La simulación de cada demo, y las notas de construcción | `chief-of-staff` |
| `vault/fuentes/` | Quien haga la investigación; cada nota la escribe una sola sesión |
| `CLAUDE.md` | `master`. Las otras proponen el texto de su sección |

Todas leen todo. Para cambiar algo en la carpeta de otra, se le pide con un encargo.

### 3. Lo que todas escriben se separa por sesión

- **Bitácora:** un archivo por día y por sesión: `2026-11-30-master.md`, `2026-11-30-visual.md`.
- **Numeración con la letra de quien escribe:** las decisiones de `visual` son `v-0001`, las de `chief-of-staff` `c-0001`; las de `master` siguen como `d-NNNN`. Lo mismo con los encargos, según quién los manda.

### 4. Cada sesión guarda solo lo suyo

- Cada commit lleva solo los archivos de quien lo hace. Nunca "todo lo que cambió".
- Los agentes del chief of staff que escriben código trabajan en una copia aparte del repositorio, como en Inisherin, y su trabajo entra cuando está revisado.

### Cuando no se ponen de acuerdo

Hay decisiones que tocan a dos sesiones. La más clara: el medio que escojan `visual` y Kendry para la imagen condiciona cómo le llegan los datos desde la simulación. Esas se deciden con Kendry, y `master` las anota como decisión del proyecto.

## Lo que esta propuesta cambia de lo ya escrito

- [[d-0011-cada-sesion-tiene-su-oficio|D-0011]] decía que `visual` decide cómo se ve. Con esto, además construye la vista.
- La bitácora de hoy es un solo archivo. El cambio empezaría el próximo día de trabajo.

## Estado

Kendry la aprobó: [[d-0014-como-cooperan-las-sesiones|D-0014]].
