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
