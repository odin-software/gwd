---
tipo: decision
numero: a-0005
fecha: 2026-12-11
estado: reemplazada por A-0008 (2026-12-11)
propuso: Claude (arquitecto)
decidio: arquitecto, por encargo de D-0033
---

# A-0005 — Cómo le llegan los días a la portada

Baja al código [[d-0033-la-portada-es-un-mundo-con-clima-de-verdad|D-0033]]: el cielo de la portada de gwd.systems sale de la simulación de Santo Domingo, con días calculados al construir la página.

## Qué se decidió

1. **Los días los saca la simulación del Demo 1**, con un comando nuevo, `demos/demo-01/sim/cmd/dias`. La portada es otra vista del mundo de Santo Domingo, y ese mundo ya lo arma el Demo 1. Que la landing lea lo que deja el Demo 1 no rompe [[a-0002-el-motor-aparte-de-los-demos|A-0002]]: la landing no es un demo, y lo que lee son archivos de datos, no código.
2. **Un archivo por día, el mismo CSV que da `/dia`**, con las mismas columnas del [[demo-01-contrato|contrato del Demo 1]], cada 10 minutos (~8 KB). Se llama `dias/AAAA-MM-DD.csv`, con la fecha de Santo Domingo. No hace falta formato ni contrato nuevo: la vista del Demo 1 ya lee ese CSV.
3. **Se calculan al construir y no se guardan en el repositorio.** El workflow de la landing los saca antes de `pnpm build` y los pone en `landing/public/dias/`, que va en el `.gitignore`.
4. **Siempre hay un año por delante.** Cada construcción saca desde unos días antes de hoy hasta 400 días después (~3 MB en total; la página baja solo el de hoy). Un cron mensual vuelve a construir y publicar, así nunca se acaban.
5. **El workflow se dispara también con lo que cambia el cielo:** `motor/**` y `demos/demo-01/sim/**`.
6. **Si falta el día pedido, la portada no inventa:** usa el día más cercano que tenga. Cómo se ve, lo decide `visual`.
7. **Lo que se publica sigue en lista blanca** ([[a-0004-publicar-gwd-systems|a-0004]]): se le agrega `dias/AAAA-MM-DD.csv` y nada más.

## Por qué

- **Nada corre en `mimir`:** no hay puerto nuevo ni carga, y no se cae.
- **Es exacto:** una fecha da siempre el mismo día ([[d-0020-el-clima-se-sortea-en-dos-pisos|D-0020]]), así que un día calculado hoy es el mismo que daría la simulación en vivo.
- **Reutiliza lo que hay:** el CSV de `/dia` ya existe, ya está probado y ya lo lee una vista.

## Cómo se hace

- [[a-0005-el-programa-que-saca-los-dias|a-0005]], para `chief-of-staff`: el comando y el workflow.
- [[a-0006-el-cielo-de-la-portada-desde-los-dias|a-0006]], para `visual`: conectar la portada a los días.
