---
tipo: decision
numero: a-0004
fecha: 2026-12-11
estado: vigente
propuso: Claude (arquitecto)
aprobo: Kendry, en la sesión `arquitecto`
---

# A-0004 — La landing vive en el repositorio de GWD

Sale de la [[propuesta-donde-cae-la-landing|propuesta del mismo día]]. Kendry: "Sí, apruebo la landing en landing/".

## Qué se decidió

1. **La landing de gwd.systems vive en `landing/`**, en el repositorio de GWD, al lado de `motor/` y `demos/`.
2. **A gwd.systems sale solo lo construido** (`landing/dist/`), nunca el repositorio. Una comprobación en la publicación impide que salga algo de `vault/`.
3. **Entra tal como Kendry la hizo.** El contenido se trabaja después con él.
4. **Con el tiempo, se alimenta del motor en vez de imitarlo:** días de la simulación calculados al construir, y el cielo junto con el de `motor/vista/` (eso lo decide `visual`). Una simulación en vivo, si algún día hace falta, sería solo para mirar, sin `/orden`, y medida en `mimir` antes de abrirla.

## Por qué

Está en la propuesta. En corto: la portada que pide el brief es el motor corriendo, y en otro repositorio habría que copiarlo, como ya pasó con su clima. Publicar la página no obliga a publicar el repositorio.

## Qué queda abierto

- ~~Quién es dueña de `landing/`.~~ Decidido en [[d-0032-la-landing-es-de-visual|D-0032]] (2026-12-11): `visual`; el texto lo escribe `master` con Kendry y llega por encargo; no se toca hasta cerrar el Demo 2.
- **El remoto en GitHub y la publicación en gwd.systems**, en una pregunta aparte a Kendry. Por D-0032, preparar la publicación espera a que se cierre el Demo 2; el remoto, como respaldo, no tiene por qué esperar.

## Cómo se hace

Encargo [[a-0003-meter-la-landing-en-landing|a-0003]] a `chief-of-staff` (hecho, `60d9b06`). Publicarla: encargo [[a-0004-publicar-gwd-systems|a-0004]], después de cerrar el Demo 2.
