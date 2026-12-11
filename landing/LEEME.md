# La landing de gwd.systems

Es la página que Kendry hizo en otra computadora y entró al repositorio tal cual el 2026-12-11, por el encargo a-0003 y la decisión [A-0004](../vault/arquitectura/decisiones/a-0004-la-landing-vive-en-el-repositorio.md). Está hecha con Vite, three.js y Lenis.

A gwd.systems sale solo lo construido, `dist/`, y nunca el repositorio. Todavía no se publica.

## Levantarla

```sh
pnpm install
pnpm dev                                  # http://localhost:5173/
pnpm dev --host 100.97.89.53              # por Tailscale: http://100.97.89.53:5173/ (con la IP, no con el nombre); nunca 0.0.0.0
```

Con `?h=16` se ve el cielo a esa hora del lugar.

## Construirla

```sh
pnpm build      # deja la página en dist/
pnpm preview    # sirve dist/ en http://localhost:4173/
```

## Capturas

`node scripts/shots.mjs <carpeta> [url]` usa el Chrome instalado y saca el hero a varias horas, la página entera de día y de noche, y la versión de celular. Sin `<carpeta>`, la guarda en `shots/`, que no entra al repositorio.
