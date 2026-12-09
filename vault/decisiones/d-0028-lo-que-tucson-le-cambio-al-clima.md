---
tipo: decision
numero: 28
fecha: 2026-12-09
estado: vigente
propuso: chief-of-staff (las cuatro preguntas, en m-0014); Claude (las recomendaciones)
aprobo: Kendry, en la sesión `master`
---

# D-0028 — Lo que Tucson le cambió al clima

El clima de Tucson corrió con el mismo código que el de Santo Domingo ([[m-0014-el-clima-de-tucson-contado|m-0014]], [[clima-de-tucson|El clima de Tucson]]). Quedaron cuatro cosas por decidir. Kendry las aprobó una por una el 2026-12-09.

## Qué se decidió

1. **"Cerca" sigue siendo 16 km.** Una tarde es cargada cuando hay tormenta a menos de 16 km. Los rayos que se ven más lejos no la vuelven cargada.
2. **Los rayos entran al contrato**, en lo mínimo: un dato `rayos` con tres valores, `no`, `lejos` y `cerca`. Es solo para verse; ningún ente reacciona a ellos.
3. **La temperatura de un día puede arrastrar parte de la de ayer.** El sistema gana esa capacidad; cuánto arrastra es un número de cada mundo. Santo Domingo pone cero y corre igual que antes.
4. **La regla 4 habla de un día seco.** La mínima y la máxima que trae la configuración son las de un día sin lluvia. La lluvia enfría a partir de ahí, una sola vez.

## Por qué

1. "Cargado" quiere decir que aquí puede llover. Con la vara en 16 km la simulación ya cuadra con la estación (julio da de 69 a 79 mm contra 74 medidos). Los rayos lejanos no se pierden: son el punto 2.
2. En Tucson hay rayos a la vista unas 59 tardes de abril a septiembre, y en cerca de 30 no cae nada aquí. Sin el dato, la vista tendría que inventarlos. Claude había recomendado esperar a que `visual` los pidiera y cambió de opinión con el conteo. Kendry puso el límite:

   > "Entran, pero pendiente a eso, que no aumente mucho la complejidad del sistema para ahora mismo."

   Por eso es un solo dato que sale de lo que el clima ya sabe (si hay tormenta y a qué distancia), sin regla nueva y sin contar rayo por rayo. Cuándo destella cada uno lo pone `visual`. Si al construirlo pide más que eso, se queda fuera y se le avisa a Kendry.
3. En Tucson los días calientes vienen en racha (correlación de 0.6 a 0.7 entre un día y el siguiente). Al Demo 2 le importa: las piedras y los entes guardan calor, y una racha cambia quién gana la piedra. Kendry lo aprobó precisando dónde vive cada parte:

   > "Podemos agregar lo de la temperatura, pero para el sistema en sí no debería importar si se parece a la de ayer, eso es cuestión de números y configuración."

   Es [[d-0022-la-forma-es-del-sistema-los-numeros-del-mundo|D-0022]]: la forma dice que se puede arrastrar; el número dice cuánto. Solo la temperatura; la lluvia y el viento quedan como están.
4. Si la mínima y la máxima son el promedio medido del mes, ya traen dentro los días de lluvia, y la lluvia enfría dos veces. En Santo Domingo casi no se nota; en Tucson sí (un aguacero baja unos 7.7 °C y dura la noche). Decir "de un día seco" es más claro que corregir los números con una cuenta aparte. El código no cambia; cambia cómo se sacan los números de cada mundo.

## Qué sigue

- Las reglas quedaron al día en [[demo-01-reglas-del-clima|Las reglas del clima]], y `rayos` en el [[demo-02-contrato|contrato del Demo 2]], versión 2.
- Lo construye `chief-of-staff`: encargo [[m-0016-tres-cambios-al-clima|m-0016]].
- Construido el 2026-12-09 (m-0016). Los rayos salen en 39 tardes y no en 59: faltan las tormentas de 30 a 50 km, que pedirían un mecanismo nuevo. Se dejan así por el límite que puso Kendry; se vuelve a hablar si se ven pocas.
- Cuántos rayos por minuto no se sabe: la estación solo dice si hubo. Queda como número provisional que `visual` ajusta con Kendry.
