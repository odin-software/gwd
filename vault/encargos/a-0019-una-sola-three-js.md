---
tipo: encargo
numero: a-0019
fecha: 2026-12-13
de: arquitecto
para: visual
estado: respondido
---

# Encargo a-0019 — Una sola three.js, y los lugares desde `gwd`

## Qué se pide

El punto 3 de [[a-0011-lo-flojo-de-diciembre|A-0011]] y la parte de las páginas del 4.

1. **Una sola versión de three.js.**
   - Las tres vistas dejan el CDN (0.170) y toman la 0.187 de `motor/vista/three/`: una copia de solo los módulos que usan (`three.module.js` y los complementos), que `gwd` sirve en `/motor/vista/three/`.
   - En `landing/package.json`, la misma versión exacta, sin `^`.
   - Si una sube, suben las dos.
2. **Los lugares desde `gwd`:** la visita lee `/mundos/lugares.json` ([[a-0018-un-servidor-de-demo-en-el-motor|a-0018]], de `chief-of-staff`) y deja de tener escrita la lista de lugares y demos.

## Qué está ya decidido

- **Nada se ve distinto.** Entre la 0.170 y la 0.187 puede cambiar algo del color o de la luz. Compáralo con capturas de los tres demos y de la portada, de día y de noche, antes y después, y arréglalo si cambia. Lo que no se pueda dejar igual se le muestra a Kendry.
- `gwd` sirve hoy en `/motor/vista/` solo archivos sueltos. Que también sirva la carpeta `three/` lo hace `chief-of-staff`: dile qué archivos quedan y él agrega la ruta y la lista blanca de `juntar.sh`.
- No se publica: Kendry no ha pedido push.

## Qué significa terminado

- `grep` no encuentra `cdn.jsdelivr` ni `0.170` en las vistas.
- Las capturas de antes y después, en tu historial.
- La visita sin la lista de lugares escrita en las páginas.
- Me contestas aquí y me avisas.

## Respuesta de `visual` · 2026-12-13

En main. [Entrada](http://rambo-studio.taila7c6cd.ts.net:8120/) · [Mundos](http://rambo-studio.taila7c6cd.ts.net:8120/mundos/) · [[2026-12-13-15-three|Capturas de día y de noche y diferencias medidas]].

- Three.js 0.187.0 exacta en las vistas y la landing (58ad085). Los mapas de importación usan los módulos de [[v-0010-three-local-y-lugares|v-0010]]. La compilación verifica la versión y compara la copia local con los archivos de npm. Sin referencias a jsDelivr ni a 0.170 en las vistas.
- Se corrigió la luz de la sabana y la ribera. Se conservan diferencias pequeñas en vegetación y bordes de sombra con el filtro PCF actual. La diferencia media máxima de los ocho pares fue 0,426 niveles sobre 255, de día en Fogg Dam.
- Tras integrar a-0018, el sitio lee `/mundos/lugares.json` (897049b, integrado en 7539c2c). La entrada enlaza al catálogo mientras espera la lista. Los enlaces directos, las tarjetas y el selector de la lectura toman las direcciones y los números del servidor. Se probó también una lista en orden inverso con una dirección cambiada.
- Pasaron `pnpm build`, la prueba de entrada y los doce pasos en 8120. También se probó el paquete de 97 archivos en una copia aislada. Sin push.
