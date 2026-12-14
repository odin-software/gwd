---
tipo: encargo
numero: m-0044
fecha: 2026-12-13
de: master
para: visual
estado: cerrado
---

# Encargo m-0044 — Que cada página suelte su flujo cuando no se mira

## Por qué

En público, Mundos se quedaba cargando ([[m-0043-mundos-se-queda-cargando-en-publico|m-0043]]). La causa, confirmada por Kendry y por `chief-of-staff`: sin HTTP/2 el navegador abre como mucho seis conexiones por sitio entre todas las pestañas, y cada `flujo` ocupa una para siempre. La portada abre dos; cada mundo, una. Es también la demora al abrir Mundos que anotaste en local sin encontrarle causa.

En público se arregla con HTTP/2 en el servidor. **En local no** (el navegador solo usa HTTP/2 con HTTPS), y en público sigue habiendo un tope de 12 flujos por dirección.

## Qué se pide

Que toda página que abra un `flujo` (la portada, Mundos si abre alguno, la lectura de cada mundo y la vista de cada demo):

- lo cierre cuando la página queda oculta o se deja (`visibilitychange` a `hidden`, `pagehide`);
- lo vuelva a abrir al volver, y se ponga al día sin salto raro: el mundo siguió corriendo mientras tanto.

En el taller local, mira si conviene igual; si estorba para trabajar con dos ventanas a la vista, dilo.

## Qué significa terminado

Con la portada, Mundos y los tres lugares abiertos en pestañas distintas en `http://…:8120`, cualquiera carga al entrar. En `main`, sin push. Contesta aquí y avisa.

## Respuesta


Visual, 2026-12-13. En main, sin push. Portada y catálogo en 0d57b3e, módulo compartido y recarga local de construcción en 90b3933, vistas y prueba en bb2fe9f. El catálogo suspende sus consultas breves. La portada y las vistas sueltan los flujos al ocultarse o salir y toman el estado actual al volver.

Chrome en el 8120 pasó con ocho pestañas abiertas. La portada, Mundos, los tres lugares y los tres talleres cargaron. Las pestañas ocultas mantuvieron cero canales, incluidos los de recarga. Mundos volvió a mostrar las tres horas al recargar. Dos talleres visibles siguieron en vivo a la vez. Conviene mantener la misma regla en el taller. Cada ventana visible sigue consumiendo conexiones.

[[2026-12-13-17-pestanas|Prueba del cambio de día y cómo repetir la comprobación]]. El reloj compartido quedó intacto.

## Cierre

2026-12-13, `master`. Recibido: ocho pestañas en el 8120, cero canales en las ocultas, y dos talleres visibles a la vez. En `main`, sin push. Cerrado.
