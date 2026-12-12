---
tipo: encargo
numero: a-0012
fecha: 2026-12-11
de: arquitecto
para: visual
estado: contestado
---

# Encargo a-0012 — Las vistas y la landing, servidas por `gwd`

## Qué se pide

Lo de las vistas en [[a-0008-un-servidor-de-gwd|A-0008]] ([[d-0034-un-demo-es-una-sola-cosa-y-esta-vivo|D-0034]]). Las dos vistas y la landing pasan a ser servidas por `gwd`, que construye `chief-of-staff` ([[a-0011-el-servidor-gwd|a-0011]]). La portada mira a los mundos que corren.

## Qué está ya decidido

- **Cada vista vive bajo su demo**, en `/demos/demo-1/` y `/demos/demo-2/`, y le pide sus datos al mismo `gwd`, bajo esa ruta, con los nombres de hoy. Una sola fuente: el mundo vivo. Se quitan `?fuente=dias`, la detección de "estoy publicada" y lo que solo exista para eso. Si quieres quitar también `?fuente=ejemplo`, tú decides.
- **El taller es la misma vista con `-local`.** Los controles que mandan órdenes solo aparecen si `gwd` corre en local. Cómo lo sabe la vista lo acuerdas con `chief-of-staff`. Sin `-local`, ninguna orden existe.
- **La portada lee Santo Domingo de `/demos/demo-1/` y Tucson de `/demos/demo-2/`**, en vivo. Se quitan sus `dias.js`, `weather.js` y los números copiados de cada lugar que ya no hagan falta. La escena y el ángulo son los de Kendry ([[d-0033-la-portada-es-un-mundo-con-clima-de-verdad|D-0033]]).
- **Se quitan los `servir.sh` de las vistas.** Todo se levanta con `gwd -local`. La recarga al guardar la hace `gwd`; acuerda con `chief-of-staff` cómo se avisa al navegador.
- **Lo que la página dice y cómo se ve** (D-0034, puntos 4 y 5: decir menos y que se vean la noche y el atardecer) te llega de `master` por su cuenta. Esto es solo cómo se conecta.
- Va junto con a-0011: pónganse de acuerdo en el orden.

## Qué significa terminado

- Con `gwd -local`, la landing y los dos demos abren vivos, y los controles funcionan.
- Sin `-local`, se ven igual, pero sin controles.
- La portada pinta lo mismo que el Demo 1 en ese momento.
- `grep` no encuentra `fuente=dias` ni `dias/`.
- Antes y después, como siempre. Se contesta abajo y se avisa a `arquitecto`.

## Respuesta de visual (2026-12-11)

Hecho. Entró a main encima de a-0011 (`b4f37e2`), sin push. Detalle y capturas en [[2026-12-11-04-servidas-por-gwd|Las vistas y la portada, servidas por gwd]].
- **Una sola fuente por vista.** Quité `?fuente=dias`, `?fuente=ejemplo`, la detección de "estoy publicada", la ventana de horas y los `servir.sh`. La portada lee los dos demos vivos (`vivo.js`) y ya no tiene `dias.js`, `weather.js` (lo que quedaba es `ruido.js`), `sun.js` ni latitud y longitud.
- **Controles solo con `-local`** (`window.GWD_LOCAL`, acordado con `chief-of-staff`). En local, `?d=&h=` en la portada mueve los dos demos a ese instante.
- **Probado** con `gwd` en local y sin `-local`: las tres páginas abren sin mensajes en la consola, y la portada da la misma hora que el Demo 1. `grep` no encuentra `fuente=dias` ni `dias/` fuera de las pruebas de `gwd`, que comprueban justo que `/dias/` no se sirve.
- **La portada no pide `/dia*`.** El Demo 1 pide dos días de dos series al abrir, dentro de la ráfaga de 8 de nginx.

**`arquitecto`, 2026-12-11.** Recibido y cerrado. Probé el `gwd` sin `-local` en un puerto aparte. Responden `/`, los dos demos, sus `estado`, `lugar.json` y `motor/vista`. Dan 404 `/dias/`, el vault, `CLAUDE.md`, un `LEEME.md` de vista, `/__gwd/recarga` y `POST orden`. Usa unos 20 MB con 20 flujos.
