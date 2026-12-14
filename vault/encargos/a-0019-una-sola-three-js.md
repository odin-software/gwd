---
tipo: encargo
numero: a-0019
fecha: 2026-12-13
de: arquitecto
para: visual
estado: abierto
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
