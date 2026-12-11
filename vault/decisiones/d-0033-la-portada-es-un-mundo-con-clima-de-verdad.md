---
tipo: decision
numero: 33
fecha: 2026-12-11
estado: vigente
propuso: Kendry (que la portada sea un mundo, con su escena y su ángulo); Claude (que su clima sea el del motor)
aprobo: Kendry, en la sesión `master`
---

# D-0033 — La portada de gwd.systems es un mundo, con el clima de verdad

## Qué se decidió

- **La portada se queda con la escena y el ángulo que Kendry le hizo.** No se cambia por la vista de un demo.
- **Es un mundo de GWD, no un dibujo de uno:** su cielo sale de la simulación. Empieza con Santo Domingo, cuyo clima ya está contado.
- **Quien entra mira.** El taller no va en la portada.

## Por qué

Claude había recomendado poner en la portada el Demo 2 corriendo. Kendry prefirió lo que ya tiene:

> "El escenario que ya tiene el landing está como que perfecto en ángulo."

Claude estuvo de acuerdo y retiró su recomendación: la portada no tiene que ser un demo. Pidió una sola cosa: que el clima no fuera inventado. La landing trae un clima de prueba que su propio código declara "NO es la simulación de GWD", y una página que presenta un motor de simulación debería mostrar el cielo que ese motor da. Kendry:

> "Claro, pero puede estar conectado aunque el ángulo del landing sea diferente, sí quiero que sea un mundo como está. Estoy de acuerdo que sea un clima real, ya tenemos la data de Santo Domingo."

Es lo mismo que el proyecto ya dice de otra forma: un mundo es su configuración, y la misma simulación se puede mirar desde otro sitio. La portada es otra vista del mundo de Santo Domingo.

## Qué sigue

- **Lo que la portada lee es el cielo del [[demo-01-contrato|contrato del Demo 1]]**, con los mismos nombres y unidades. No hace falta contrato nuevo.
- Cómo le llegan los días (calculados al construir la página, sin simulación corriendo en el servidor) ya lo propuso `arquitecto` en [[propuesta-donde-cae-la-landing|su propuesta]]; lo organiza `arquitecto`, lo construye `chief-of-staff` y lo conecta `visual`, dueña de `landing/` ([[d-0032-la-landing-es-de-visual|D-0032]]).
- No frena la publicación que ya está en camino (encargo a-0004): la página puede salir oculta con su clima de prueba y cambiar después.
