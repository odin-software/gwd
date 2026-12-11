# La landing de gwd.systems

Es la página que Kendry hizo en otra computadora y entró al repositorio tal cual el 2026-12-11, por el encargo a-0003 y la decisión [A-0004](../vault/arquitectura/decisiones/a-0004-la-landing-vive-en-el-repositorio.md). Está hecha con Vite, three.js y Lenis.

A gwd.systems sale solo lo construido, `dist/`, y nunca el repositorio. Todavía no se publica.

## Levantarla

```sh
pnpm install
pnpm dev                                  # http://localhost:5173/
pnpm dev --host 100.97.89.53              # por Tailscale: http://100.97.89.53:5173/ (con la IP, no con el nombre); nunca 0.0.0.0
```

Con `?h=16` se ve el cielo a esa hora del lugar, y con `?d=2026-12-02`, otro día.

## El cielo

El de Santo Domingo sale de los días de la simulación (D-0033, A-0005), no de `weather.js`. La página lee `dias/AAAA-MM-DD.csv` (`src/world/dias.js`): el mismo CSV de `/dia` del Demo 1, cada 10 minutos, con la fecha de Santo Domingo. Al publicar los saca el workflow. Para `pnpm dev`, se ponen en `public/dias/`, que no entra al repositorio. Cómo sacarlos lo dice el encargo a-0005; con la simulación del Demo 1 corriendo, sirve también:

```sh
for d in 2026-12-10 2026-12-11 2026-12-12; do curl -s "http://127.0.0.1:8124/dia?fecha=$d&paso=10" > public/dias/$d.csv; done
```

- Si falta el día, se usa el más cercano (hasta 7 días hacia cada lado), con su misma hora.
- Si no hay ninguno, el cielo queda despejado y en calma, con el sol de la cuenta, y se avisa en la consola.
- Tucson sigue con el clima de prueba de `weather.js`: todavía no tiene días publicados.

`node scripts/shots.mjs` acepta `HORAS='9,15,22'` y `QUERY='&d=2026-12-02'` para fijar las horas y el día.

## Construirla

```sh
pnpm build      # deja la página en dist/
pnpm preview    # sirve dist/ en http://localhost:4173/
```

## Capturas

`node scripts/shots.mjs <carpeta> [url]` usa el Chrome instalado y saca el hero a varias horas, la página entera de día y de noche, y la versión de celular. Sin `<carpeta>`, la guarda en `shots/`, que no entra al repositorio.
