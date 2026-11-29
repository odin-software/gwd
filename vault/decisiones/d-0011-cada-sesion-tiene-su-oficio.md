---
tipo: decision
numero: 11
fecha: 2026-11-29
estado: vigente; Kendry aprobó también el detalle
propuso: Kendry
aprobo: Kendry
---

# D-0011 — Cada sesión tiene su oficio, y con las que Kendry habla son pestañas

## Qué se decidió

Dicho por Kendry el 29 de noviembre de 2026.

1. **`master` conversa sobre los sistemas**: cómo funciona o funcionaría algo. No se llena con cómo se ve algo.

   > "No quiero llenar Master, que es quien conversa sobre los sistemas, con información sobre cómo se ve algo particularmente, más que cómo funciona o funcionaría algo."

2. **Lo visual se trabaja aparte**, en una sesión propia con mucho contexto, y con Kendry presente. No se maneja como el trabajo que se manda a hacer y se espera.

   > "A mí casi siempre me importa que las cosas visuales estén bien, finas, definidas. [...] Cuando se va a trabajar lo visual, que simplemente no se maneje tan asíncrono como funcionan los agentes que van a trabajar algo de research."

3. **`chief-of-staff` es otra pestaña** del espacio `gwd`, y maneja sus agentes por dentro. Tampoco se llena de decisiones visuales.

4. **Una sesión con la que Kendry tiene que hablar es una pestaña, no un subagente.**

   > "Si es una sesión en la que voy a tener que hablar, trabajar, que sea una sesión en un tab aparte en vez de un subagente, porque es un poco más fácil trabajar."

5. **Se aprovecha lo que Herdr y `hc` ofrecen** para organizar el espacio `gwd`.

6. **`master` corre en Fable; las demás sesiones, en Opus.** Kendry: "Las otras sesiones que no son master van con Opus, no Fable."

## Por qué

- Kendry no quiere que una sola sesión cargue con todas las decisiones. Cada una se llena de lo suyo y conserva el contexto para eso.
- Lo visual pide ir y venir con él; lo que se investiga o se construye puede hacerse mientras él atiende otra cosa.

## El detalle, propuesto por Claude

Kendry lo aprobó: "Con tu recomendación: está bien así efectivamente." Los oficios quedaron escritos en `CLAUDE.md`, en la raíz del repositorio.

### Las pestañas del espacio `gwd`

| Pestaña | Oficio | Kendry habla ahí |
|---|---|---|
| `master` | Pensar: qué sistemas hay, cómo funcionan, qué se decide y por qué. Define cada demo. | Sí |
| `visual` | Cómo se ve cada demo y cada mundo. | Sí, de ida y vuelta |
| `chief-of-staff` | Hacer: reparte el trabajo en agentes y le lleva a Kendry su lista de pendientes. | Sí |
| Agentes del chief of staff | Investigar o construir una tarea. No son pestañas; salen en el menú de agentes. | No; preguntan a través del chief of staff |

Es la misma forma de chief of staff que Kendry ya usa en Inisherin desde el 26 de noviembre de 2026, con una pestaña más para lo visual.

### Cómo se pasan el trabajo

Las sesiones no comparten memoria. Lo que comparten es este vault.

- Cada sesión, al abrir, lee `CLAUDE.md` y ahí encuentra su oficio.
- Cuando una sesión le pide algo a otra, escribe un **encargo**: una nota corta en `vault/encargos/` que dice qué se pide, qué se da por decidido y qué notas leer. Después le avisa a la otra pestaña con `hc send`.
- La otra sesión contesta en la misma nota y avisa de vuelta.

### Dónde está la raya entre `master` y `visual`

La definición de un demo, que hace `master`, dice **qué tiene que poder notarse**: la hora, la estación, si llueve y cuánto. No dice cómo se ve. Con eso `visual` decide el aspecto junto a Kendry.

### Lo de Herdr que se usaría

- Pestañas con nombre dentro del espacio `gwd`, abiertas en la carpeta del vault.
- `hc send` para avisarse entre pestañas.
- Agentes hijos del chief of staff con `hc run --bg`.
- `herdr-app shot` para guardar capturas de la ventana como parte del historial.
- Plantillas de `hc` para los oficios que se repitan, como investigar con fuentes. Hoy no hay ninguna creada.

### Cuándo se abren

Cada pestaña se abre cuando tenga su primer encargo, no antes. Una sesión abierta sin nada que hacer no aporta.

## Lo que no resuelve

- Las reglas propias de `chief-of-staff` y de `visual`.
- Dónde vive el código de los demos.
