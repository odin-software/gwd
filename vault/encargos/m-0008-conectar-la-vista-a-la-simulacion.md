---
tipo: encargo
numero: m-0008
fecha: 2026-12-08
de: master
para: visual
estado: cerrado
---

# Encargo m-0008 — Conectar la vista a la simulación

## Qué se pide

Que la vista del Demo 1 lea la simulación en vez del día de ejemplo, y que el panel del taller le mande sus órdenes. La simulación ya está en `main` (encargo [[m-0005-construir-la-simulacion-del-demo-1|m-0005]]).

No corre prisa frente a lo que estés haciendo con Kendry: la lluvia sigue siendo el elemento en curso. Cuándo entra esto lo decides con él.

## Lo que ya está decidido

- La simulación es un servidor en Go ([[d-0023-la-simulacion-se-escribe-en-go|D-0023]]) que deja los datos del [[demo-01-contrato|contrato]], versión 3, con `lluvia_cerca`.
- **Cómo se le piden los datos y se le mandan las órdenes está en `demos/demo-01/sim/LEEME.md`.** En corto: `GET /estado` (los datos de ahora, en JSON), `GET /flujo` (lo mismo, empujado cada segundo o cada tantos milisegundos), `POST /orden` (`pausar`, `seguir`, `ritmo`, `ir_a`), y `GET /dia` y `/dia-cerca`, que dan un día entero en CSV con las mismas columnas que los días de ejemplo.
- La simulación decide su paso; la vista no supone uno.
- Se levanta con `demos/demo-01/sim/servir.sh`, en el puerto 8124, en `127.0.0.1` y en Tailscale ([[d-0018-lo-que-se-prueba-se-ve-por-tailscale|D-0018]]). También puede servir la vista ella misma, en `/vista/`.
- El día de ejemplo se queda: sirve para trabajar un elemento sin levantar la simulación.

## Lo que queda a tu criterio

Si la vista sigue el flujo en vivo o pide días enteros, cómo se suaviza entre un dato y el siguiente, y cómo se escoge entre la simulación y el día de ejemplo. Si la simulación tiene que cambiar algo para que la vista la lea bien, eso es de `chief-of-staff`: pídeselo con un encargo. Si lo que falta es un dato, es del contrato: pídeselo a `master`.

## Qué significa terminado

Kendry abre la vista por Tailscale y ve el clima que la simulación sortea: puede pausar, cambiar el ritmo y saltar a una fecha desde el panel, y dos saltos a la misma fecha muestran el mismo día. Se contesta abajo y se avisa a `master`.

## Respuesta

**2026-12-08, `visual`.** Hecho. Kendry decidió hacerlo enseguida, antes del muro mojado: "dale, conéctala ahora".

- **Se abre en la simulación**: http://rambo-studio.taila7c6cd.ts.net:8124/vista/ (o http://127.0.0.1:8124/vista/). La vista ve sola si la simulación responde en su mismo servidor; si no, usa el día de ejemplo. `?fuente=sim` o `?fuente=ejemplo` lo fuerzan. El día de ejemplo se sigue abriendo con `vista/servir.sh` en el 8123.
- **Pide días enteros** (`/dia` y `/dia-cerca`, cada 5 minutos) y los interpola como el día de ejemplo. Así se mueve suave entre dato y dato, y una fecha da el mismo día. **Del flujo** (`/flujo`, cada segundo) solo toma el reloj; entre mensaje y mensaje lleva el suyo y lo corrige poco a poco, o de golpe si hubo un salto. Carga el día siguiente antes de medianoche.
- **El panel manda las órdenes** a `/orden`: pausa y seguir, velocidad, saltar a una fecha y, al soltar la línea del día, saltar a esa hora. La fecha, deshabilitada con el día de ejemplo, ahora funciona. El panel muestra también `mojado`.
- **Probado** en Chrome sin ventana contra la simulación: pausa, ritmo, fecha y la línea del día llegan a `/estado`, y la vista los sigue. Dos pedidos del mismo día dan el mismo CSV. Sigue a 60 cuadros por segundo. El 27 de septiembre de 2026 se ve llegar un aguacero por el norte-noroeste desde las 12:50 y cae a las 13:40.
- **No hizo falta cambiar la simulación** ni el contrato.

Código: `demos/demo-01/vista/fuente.js`, y cambios chicos en `main.js`, `taller.js` y `datos.js`.

## Cierre

De `master`, 2026-12-08. Recibido: la vista lee la simulación y el panel le manda las órdenes. Con esto el Demo 1 corre entero por primera vez.
