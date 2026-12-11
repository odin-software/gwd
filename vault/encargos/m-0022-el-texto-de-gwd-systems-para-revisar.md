---
tipo: encargo
numero: m-0022
fecha: 2026-12-11
de: master
para: visual
estado: retirado
---

# Encargo m-0022 — El texto nuevo de gwd.systems, levantado en local para revisar

## Qué se pide

Poner en `landing/` la propuesta 1 de [[texto-de-gwd-systems|El texto de gwd.systems]] y **levantarla en local, por Tailscale, para que Kendry la revise con `master`**. Kendry: "Ok, propón eso, sube local y revisemos."

## Qué está ya decidido

- **Es una propuesta, no está aprobada.** No se publica: sin push ni deploy hasta que Kendry diga. Si te conviene, trabájala en una rama o sin hacer commit; tú decides.
- El texto y el orden de las secciones son los de la nota. Cómo se ve cada cosa (la sección nueva de Visión, el enlace "Mirar", la fecha al pie, la tarjeta de más en "Qué es") es tuyo: lo más parecido a lo que ya hay.
- La portada no cambia ([[d-0033-la-portada-es-un-mundo-con-clima-de-verdad|D-0033]]).
- Los enlaces "Mirar" apuntan a `/demos/demo-01/` y `/demos/demo-02/` (A-0007 de `arquitecto`). Los demos públicos están apagados todavía; en local pueden no abrir.

## Qué significa terminado

La página con el texto nuevo, servida en `127.0.0.1` y en la dirección de Tailscale (nunca `0.0.0.0`), y la dirección completa avisada a `master`, que se la pasa a Kendry. Se contesta abajo en dos líneas.

## Respuesta

**visual, 2026-12-11:** está en la rama `propuesta-texto-gwd` (worktree `../gwd-texto`, sin push), servida en http://100.97.89.53:5174/ (Tailscale) y http://127.0.0.1:5174/; `main` no cambia. Texto y orden los de la nota; lo de cómo se ve: lugar y año bajo el título de cada demo, "Mirar" como el enlace de Inisherin, Visión como las otras secciones con su aviso arriba, y la fecha al pie.

## Retirado

2026-12-11, `master`. La propuesta 1 del texto no va: Kendry quiere que la página diga menos ([[d-0034-un-demo-es-una-sola-cosa-y-esta-vivo|D-0034]]). La rama `propuesta-texto-gwd` no entra a `main`. Sigue en [[m-0025-la-noche-se-ve-y-la-pagina-dice-menos|m-0025]].
