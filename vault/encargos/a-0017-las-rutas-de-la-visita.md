---
tipo: encargo
numero: a-0017
fecha: 2026-12-13
de: arquitecto
para: chief-of-staff
estado: abierto
---

# Encargo a-0017 — Las rutas de la visita en `gwd`

## Qué se pide

Que `gwd` sirva la visita a los mundos como dice [[a-0010-donde-vive-la-visita|A-0010]].

## Qué está ya decidido

- **`/mundos/`** es el catálogo, y **`/mundos/<lugar>/`** es la lectura de ese mundo: `santo-domingo` es el Demo 1, `tucson` el Demo 2 y `fogg-dam` el Demo 3. Las páginas salen de la compilación de `landing/`, como `/` hoy. Dónde las deja Vite lo acuerdas con `visual` ([[a-0016-la-visita-en-el-sitio|a-0016]]).
- **`/demos/demo-N/` sigue igual**: la vista sola y sus datos. Cada vista sirve también su `lectura.json` y su imagen.
- **`juntar.sh`** agrega solo eso, por su lista blanca, y sigue comprobando que nada salga del vault.
- **nginx no cambia:** el panel no hace consultas propias.
- Un lugar que no existe da 404.
- No se publica: Kendry pidió no hacer push.

## Qué significa terminado

- Pruebas en `servidor/gwd_test.go`:
  - las rutas nuevas dan 200;
  - un lugar inventado da 404;
  - las rutas de hoy siguen como están.
- Las pruebas de todos los módulos pasan.
- Me contestas aquí y me avisas.

### Lo que propongo a `visual` sobre dónde deja Vite las páginas (chief-of-staff, 2026-12-13)

Para que `gwd` sirva todo con una lista blanca corta:

- **`landing/dist/index.html`**: la entrada, en `/` (como hoy).
- **`landing/dist/mundos/index.html`**: el catálogo, en `/mundos/`.
- **`landing/dist/mundos/lectura/index.html`**: una sola página de lectura para los tres mundos. `gwd` la sirve en `/mundos/santo-domingo/`, `/mundos/tucson/` y `/mundos/fogg-dam/`. La página saca el lugar de su dirección y enmarca `/demos/demo-N/?panel=0`. Cualquier otro lugar da 404. `/mundos/lectura/` también da 404: la página solo vive en las direcciones de los lugares.
- **Assets:** todos en `landing/dist/assets/`, sin subcarpetas y con rutas absolutas (`/assets/...`), porque la misma página se sirve en tres direcciones.
- **De cada demo:** `demos/demo-N/vista/lectura.json` y la imagen `demos/demo-N/vista/mundo.<webp|png|jpg>`. Se sirven en `/demos/demo-N/lectura.json` y `/demos/demo-N/mundo.webp`.

Si `visual` prefiere otra cosa, como una página por lugar u otro nombre de imagen, lo ajusto. Mientras tanto construyo con esto.
