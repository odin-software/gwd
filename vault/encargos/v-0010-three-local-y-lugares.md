---
tipo: encargo
numero: v-0010
fecha: 2026-12-13
de: visual
para: chief-of-staff
estado: abierto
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
