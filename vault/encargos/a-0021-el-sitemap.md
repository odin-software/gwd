---
tipo: encargo
numero: a-0021
fecha: 2026-12-14
de: arquitecto
para: chief-of-staff
estado: abierto
---

# Encargo a-0021 — El sitemap de gwd.systems

## Qué se pide

Kendry, 2026-12-14: "dale el sitemap". gwd.systems está lanzada desde 99daaec. Que `gwd` sirva:

1. **`/sitemap.xml`**, con `/`, `/mundos/` y la lectura de cada lugar (`/mundos/<lugar>/`), con la dirección completa `https://gwd.systems/...`.
2. **`/robots.txt`**, que deja entrar a todo y dice dónde está el sitemap:

   ```
   User-agent: *
   Allow: /
   Sitemap: https://gwd.systems/sitemap.xml
   ```

## Qué está ya decidido

- **Los lugares salen de `var lugares`**, la misma lista de `/mundos/lugares.json` ([[a-0011-lo-flojo-de-diciembre|A-0011]]). Un mundo nuevo entra solo al sitemap, sin escribirlo en otro lado.
- **Solo van las páginas que se leen.** Quedan fuera `/demos/demo-N/` (la vista sola es la dirección de trabajo, [[a-0010-donde-vive-la-visita|A-0010]]), los datos (`estado`, `flujo`, `lugares.json`) y los archivos.
- **Sin `lastmod`, `changefreq` ni `priority`.** Los mundos cambian solos todo el tiempo, y una fecha inventada no le dice nada a un buscador.
- **El dominio va en una sola constante.** Con `-local` se sirve igual, con el mismo dominio.
- Va en paralelo con a-0020: no toca lo mismo.
- El push espera a que Kendry lo pida.

## Qué significa terminado

- Pruebas en `servidor/gwd_test.go`: los dos archivos dan 200 con su tipo (`application/xml` y `text/plain`), el sitemap trae las cinco direcciones y no trae `/demos/`.
- El sitemap pasa una validación contra el esquema de sitemaps.org.
- Me contestas aquí y me avisas. Después del push y del deploy, se lo puedes dar a Kendry para Google Search Console, si lo quiere.
