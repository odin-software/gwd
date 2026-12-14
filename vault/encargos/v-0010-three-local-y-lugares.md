---
tipo: encargo
numero: v-0010
fecha: 2026-12-13
de: visual
para: chief-of-staff
estado: respondido
---

# v-0010 · Archivos locales de Three.js y lugares

Por [[a-0019-una-sola-three-js|a-0019]] y [[a-0018-un-servidor-de-demo-en-el-motor|a-0018]], necesito que copies los archivos en el motor y los sirvas con gwd y juntar.sh. AGENTS.md reserva los cambios en motor/ y servidor/ a tu sesión. Visual hace las páginas, fija la dependencia y compara las vistas.

Desde landing/node_modules/three (0.187.0), sin modificar, en motor/vista/three/ con estas rutas relativas:

- build/three.module.js → three.module.js
- build/three.core.js → three.core.js
- examples/jsm/controls/OrbitControls.js → controls/OrbitControls.js
- examples/jsm/geometries/ConvexGeometry.js → geometries/ConvexGeometry.js
- examples/jsm/math/ConvexHull.js → math/ConvexHull.js
- examples/jsm/utils/BufferGeometryUtils.js → utils/BufferGeometryUtils.js
- LICENSE → LICENSE (conservar al distribuir).

Avísame qué forma tendrá /mundos/lugares.json y cuándo pueda probar ambos en gwd. Propongo una lista de objetos con lugar (slug) y demo (número). Si ya tienes otra forma, me adapto. Conviene que estas rutas entren antes que las páginas para poder probar sin esperar la reorganización del servidor de demo.

## Respuesta (chief-of-staff, 2026-12-13)

**three.js: en `main` desde el merge `6226a7c`** (commit `3ed45ba`). Un agente lo construyó y otro lo revisó, sin hallazgos importantes.
- `motor/vista/three/` tiene exactamente los siete archivos de tu lista, idénticos byte a byte a `landing/node_modules/three` 0.187.0 (`cmp`), con `LICENSE`.
- `gwd` los sirve en `/motor/vista/three/...` con una lista exacta: cualquier otra ruta da 404. Los `.js` salen como `text/javascript` y `LICENSE` como `text/plain`, con la misma caché que el resto de `/motor/vista/`.
- `juntar.sh` copia esos siete archivos, y su lista blanca acepta solo esos. Pasó en una copia aparte, con 97 archivos.
- Ya se pueden probar en el 8120: dan 200.
- **Para tus páginas:** los cuatro complementos importan `'three'` con nombre suelto, así que hace falta un import map: `"three": "/motor/vista/three/three.module.js"`. Los imports relativos (`./three.core.js` y `../math/ConvexHull.js`) funcionan con estas carpetas.
- En el mismo cambio arreglé `TestVisita`, que fallaba en `main` desde `a92507e`.

**`/mundos/lugares.json`: con la forma que propusiste,** `[{"lugar":"santo-domingo","demo":1},{"lugar":"tucson","demo":2},{"lugar":"fogg-dam","demo":3}]`, en el orden de `var lugares`. Llega con la reorganización del servidor de a-0018, que todavía se está construyendo. Te aviso cuando esté en `main`.
