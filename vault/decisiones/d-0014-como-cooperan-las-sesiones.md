---
tipo: decision
numero: 14
fecha: 2026-11-29
estado: vigente
propuso: Claude, a partir de una pregunta de Kendry
aprobo: Kendry
---

# D-0014 — Cada cosa tiene una sola dueña, y las sesiones se encuentran en un contrato

## Qué se decidió

Las tres pestañas trabajan en la misma carpeta y en la misma rama. Para que cooperen sin pisarse:

1. **Un contrato por demo.** Los datos que la simulación deja y la vista lee, con nombres, unidades y rangos. `chief-of-staff` construye la simulación; `visual` construye la vista; `master` es dueña del contrato. Ninguna espera a la otra: `visual` puede pintar con datos de ejemplo desde el primer día.
2. **Cada carpeta tiene una sola dueña.** Todas leen todo; para cambiar algo de otra, se pide con un encargo.
3. **Lo que todas escriben se separa por sesión.** Una bitácora por día y por sesión. La numeración lleva la letra de quien escribe: `d-` para `master`, `v-` para `visual`, `c-` para `chief-of-staff`; en los encargos, `m-`, `v-` y `c-`.
4. **Cada sesión guarda solo lo suyo.** Un commit lleva solo los archivos de quien lo hace. Los agentes que escriben código trabajan en una copia aparte.
5. **Lo que toca a dos sesiones se decide con Kendry**, y `master` lo anota.

El detalle, con la tabla de dueñas, está en `CLAUDE.md`, que es donde lo lee cada sesión al abrir.

Viene de la pregunta [[como-cooperan-las-sesiones|¿Cómo cooperan las sesiones sin pisarse?]] Kendry: "Adelante, sí."

## Por qué

- **Kendry quiere afinar lo visual sin esperar.** Si la imagen la construyeran los agentes del chief of staff, cada ajuste pasaría por ellos. Con el contrato, `visual` cambia la vista directo.
- **Es la misma idea del motor.** Los sistemas no se llaman entre sí: se encuentran en un lugar común. Las sesiones tampoco.
- **Es una lección ya pagada.** La simulación separada de la vista viene de Ocity e Inisherin ([[metro-y-ocity|Metro y Ocity]]). Y la vista solo puede pintar lo que está en el contrato, que es "lo que ves es lo que simulas".
- **Ya había pasado.** El mismo día, antes de esta regla, `visual` escribió su primera decisión como `d-0013` y editó la bitácora, `inicio.md` y `CLAUDE.md`, que también escribe `master`. No hubo daño, pero fue suerte.

## Lo que cambia de lo anterior

- [[d-0011-cada-sesion-tiene-su-oficio|D-0011]] decía que `visual` decide cómo se ve. Ahora, además, construye la vista.
- La decisión de `visual` [[d-0013-como-se-trabaja-lo-visual|D-0013]] se queda con su número, y el encargo 0001 con su nombre. Las reglas de numeración aplican desde aquí.
- La bitácora del 29 de noviembre de 2026 es un solo archivo, escrito por `master` y por `visual`. Desde el siguiente archivo, cada sesión tiene la suya.

## Lo que no resuelve

- Cómo le llegan los datos a la vista. Depende del medio que escojan `visual` y Kendry.
- Las reglas propias de `chief-of-staff`.
