---
tipo: concepto
fecha: 2026-11-29
estado: provisional
propuso: Claude, a partir de un pedido de `visual`
---

# Decorado

Lo que se ve en un mundo o en un demo y no es un [[sistema|sistema]] ni un [[ser|ser]].

Salió con el [[demo-01-tiempo-y-clima|Demo 1]]: la sesión `visual` pidió que los árboles y las palmas entraran en la vista, moviéndose con el viento, sin que eso los volviera un sistema de plantas. Kendry lo aprobó: "Sí, decorado."

## La regla que Claude propone

Sin aprobar como regla general; hoy vale solo para el Demo 1.

El decorado puede **reaccionar** a los datos que los sistemas dejan, pero no **recuerda** nada por su cuenta.

- Una palma que se dobla según `viento_fuerza` es decorado. Lo que se ve sale de un dato real.
- Un árbol que florece en mayo ya no lo es: necesita saber en qué punto de su año está, y eso es un estado propio. Sería un sistema.

## Por qué importa la raya

Decidimos que lo que se ve tiene que ser verdad ([[d-0003-quien-mira-nunca-interviene|D-0003]]). Si el decorado empieza a guardar cosas por su cuenta, la vista tendría un pedazo de mundo que la simulación no conoce, y ningún otro sistema podría leerlo.

La raya también dice cuándo algo pide un dato nuevo. Si para pintar bien hace falta recordar algo, como qué tan mojado quedó el suelo, eso no se resuelve en la vista: se pide en el contrato. Ver [[que-le-falta-al-contrato-del-demo-1|¿Qué le falta al contrato del Demo 1?]]
