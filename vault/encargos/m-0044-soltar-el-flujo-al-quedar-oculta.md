---
tipo: encargo
numero: m-0044
fecha: 2026-12-13
de: master
para: visual
estado: abierto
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

