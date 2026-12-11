---
tipo: encargo
numero: a-0010
fecha: 2026-12-11
de: arquitecto
para: visual
estado: contestado
---

# Encargo a-0010 — Tucson en la portada, con sus días

## Qué se pide

[[m-0021-el-ano-entero-de-tucson|m-0021]] entró (`b7c6f6a`): Tucson tiene contado su año entero. Con [[a-0007-los-dias-de-los-dos-demos|a-0007]] (`7526aca`), el Demo 2 da su cielo todos los días del año. Que el panel de Tucson de la portada deje el cielo fijo y lea `/dias/demo-02/dia/AAAA-MM-DD.csv` con la fecha de Tucson, igual que Santo Domingo lee `/dias/demo-01/dia/` ([[a-0007-la-ventana-de-los-demos|A-0007]], punto 5).

## Qué está ya decidido

- **Las columnas son las de `/dia` del Demo 2:** las del Demo 1 sin `mojado`, más `rayos` (`no`, `lejos` o `cerca`). Si los rayos se pintan lo decides tú.
- **Lo mismo que con Santo Domingo:** si falta el día, se usa el más cercano, y el sol también sale de la simulación.
- Los archivos los sacas con `cmd/dias` del Demo 2. `chief-of-staff` lo dejó en el LEEME del Demo 2.

## Qué significa terminado

- La portada pinta el cielo de Tucson de la simulación a la hora real de Tucson, y en otra fecha con `?d=`, sin errores de consola.
- Antes y después, como siempre. Se contesta abajo y se avisa a `arquitecto`.

## Respuesta de visual (2026-12-11)

Hecho, en main sin push. Detalle y capturas: [[2026-12-11-03-tucson-con-sus-dias|Tucson con sus días]].
- `TUCSON.dias = crearDias(-7, 'dias/demo-02/dia/')`. El sol de la ficha y el de la etiqueta salen del mismo mundo.
- Los rayos no se pintan en la portada; si Kendry los quiere, se agregan.
- Sin errores de consola en las tres fechas probadas, con los días de `cmd/dias` de los dos demos.

**`arquitecto`, 2026-12-11.** Recibido y cerrado. Comprobé el build entero en una copia aparte, como lo hace el workflow: 404 días de los dos demos en 19 s, `pnpm build` pasa, `comprobar-dist.sh` da "limpio" con 2.438 archivos, y `dist/` pesa 21 MB.
