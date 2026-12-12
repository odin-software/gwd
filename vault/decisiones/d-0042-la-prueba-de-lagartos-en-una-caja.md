---
tipo: decision
numero: 42
fecha: 2026-12-12
estado: vigente
propuso: Kendry
aprobo: Kendry, en la sesión `master`
---

# D-0042 — El primer experimento físico: la prueba de lagartos en una caja, como terrario

## Qué se decidió

La escena de la prueba de lagartos del Demo 2 (`demos/demo-02/vista/prueba-lagartos.html`) se proyecta sobre una caja que Kendry tiene, **como si la caja fuera un terrario**: tres caras, la de arriba y dos lados, y cada una deja ver la misma escena desde su lado.

Se hace con [[ghost-arcade|Ghost Arcade]], que calza la imagen con la caja y acepta una página de Three.js como capa.

Es un experimento aparte: no es parte del Demo 3 ni toca ningún contrato.

## Por qué

Lo trajo Kendry: "lo que tenemos de la prueba de lagarto quisiera que le hiciéramos projection mapping a una caja que tengo, hay algo que se llama ghost arcade que tal vez ayude con eso". Y cómo: "la quiero es como si fuera un terrario, 3 caras, arriba y dos lados".

Es el primer paso físico del terrario de [[ecosistema|El ecosistema de GWD]], con algo que ya existe.

Claude había propuesto dos caminos (la caja como pantalla, o la caja como la piedra con solo los lagartos) y recomendó el segundo. Kendry escogió otro: la caja como terrario. Claude también había recomendado hacer el mapeo dentro de la propia vista; lo retiró al saber que se trataba de la prueba, que no lee el mundo vivo, y que Ghost Arcade sí tiene entradas en vivo.

## Lo que queda para después

Que el terrario muestre un mundo vivo. Hay dos caminos sin verificar: capturar la ventana de la vista, o pasar los datos del `gwd` por el DataHub de Ghost Arcade.
