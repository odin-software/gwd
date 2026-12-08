---
tipo: decision-visual
numero: 8
fecha: 2026-12-07
demo: 1
elemento: cielo
estado: vigente
reemplaza: v-0007
propuso: Claude (sesión `visual`), después de que Kendry pidiera "si tenemos que usar hasta shaders, es aceptable"
aprobo: Kendry
---

# V-0008 — Las nubes se dibujan en un shader, con luz suave

Reemplaza a [[v-0007-las-nubes-son-volumenes-con-pocos-tonos|V-0007]].

## Qué se decidió

Las nubes del [[cielo|cielo]] son **una capa de nubes dentro del shader del cielo**, como quedó el 2026-12-01 ([[2026-12-01-01-nubes-de-verdad-y-arboleda|historial]]):

- La mirada atraviesa la capa paso a paso; un **ruido 3D** dice cuánta nube hay en cada punto.
- **Sombra propia** hacia el sol: cima blanca, panza gris, bordes encendidos con el sol detrás.
- **Luz suave**, no por bandas: se abandona el "pocos tonos" de V-0007.
- **Base casi plana pero blanda**, cúpulas arriba, bordes deshilachados.
- La luz y la cantidad salen del contrato: el sol del momento y la cifra de nubes.

## Por qué

- Los racimos de esferas de V-0007 se veían falsos: "Las nubes con esa parte chata se ven muy fake" (Kendry, 2026-12-01).
- Lo que V-0007 buscaba se conserva: son volúmenes, la luz de cualquier hora sale sola y una nube puede crecer (las torres, cuando el contrato las traiga).
- Va a 60 cuadros por segundo, también en retina.

## Lo que dijo Kendry

> "Sí, apruebo las nubes como están ahora efectivamente."

## Evidencia

`recursos/visual/demo-01/cielo/pruebas/nubes-v2-*.jpg`: el día de ejemplo a siete horas.
