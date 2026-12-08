---
tipo: pregunta
fecha: 2026-11-29
estado: decidida
planteo: Claude, al leer la respuesta del encargo m-0002
---

# ¿Cómo se salta a un momento?

## De dónde sale

El taller del [[demo-01-contrato|Demo 1]] tiene la orden `ir_a`: saltar a una fecha y una hora. El contrato ya dejaba anotado que, si alguien salta dos veces al 15 de agosto, debería ver el mismo día.

La investigación del clima ([[un-dia-de-clima-en-santo-domingo|Un día de clima en Santo Domingo]]) propone dos reglas que tiran para lados contrarios:

- **R1, el mismo día siempre es el mismo día.** El clima de una fecha sale de un sorteo fijo hecho con esa fecha.
- **R3, los días de lluvia se pegan.** Si ayer llovió, hoy es más probable que llueva. Entonces el día de hoy depende de ayer, y ayer de anteayer.

## El problema de fondo

No es solo del clima. Hay dos clases de sistema:

- **Los que no recuerdan.** El tiempo: la posición del sol sale de la fecha y la hora, y de nada más. Saltar es calcular.
- **Los que recuerdan.** El suelo, si entra al demo: qué tan mojado está depende de cuánto llovió y cuánto sol hubo en las horas anteriores. Para saber cómo está el 15 de agosto a las 6 de la tarde, hay que haber pasado por la tarde del 15.

El clima puede caer en cualquiera de las dos, según cómo se escriba.

Cuando los mundos tengan seres con memoria, casi todo será de la segunda clase. Lo que se decida aquí es la primera versión de cómo un mundo llega a un momento que nadie estaba mirando, que toca [[d-0008-lo-que-nadie-mira-queda-resumido|D-0008]].

## Caminos que ve Claude

1. **Todo sale de la fecha.** Ningún sistema recuerda. Saltar es gratis, pero los días no se pueden pegar ni el suelo puede quedar mojado de ayer. Contradice lo que midió la investigación.
2. **El clima se sortea por año, en dos pisos.** Con un sorteo fijo por año se decide de una vez qué días llueve, encadenados como pide R3. Son 365 decisiones. Lo de adentro de cada día, a qué hora y cómo cae, sale de un sorteo fijo por día. El clima queda sin memoria hacia afuera: una fecha da siempre el mismo día. Los sistemas que sí recuerdan, como el suelo, llegan al momento pedido repasando rápido las horas anteriores.
3. **Saltar es correr rápido.** Para ir a una fecha, la simulación corre sin mostrarse desde donde está hasta allá. Es lo más general, pero dos saltos a la misma fecha desde sitios distintos dan días distintos, y no se puede ir hacia atrás.

**Recomendación de Claude:** el camino 2. Cumple R1 y R3 a la vez, y deja a la vista la diferencia entre un sistema que recuerda y uno que no, que el motor va a necesitar de todos modos. Sin decidir.

## Lo que falta saber

- Cuántas horas hacia atrás tiene que repasar el suelo para que el resultado sea el mismo. Según la investigación, un charco dura de tres a seis horas de sol, y de noche casi no seca: un día o dos bastarían.
- Si en un mundo, donde nadie salta, hace falta que el clima sea repetible. Para Claude sí: deja volver a ver un día y comprobar que una regla hace lo que dice.

## Estado

Decidida el 2026-12-08: el camino 2, con un ajuste que salió de Kendry (el piso del año decide el ánimo del día, no si llueve). Ver [[d-0020-el-clima-se-sortea-en-dos-pisos|D-0020]].
