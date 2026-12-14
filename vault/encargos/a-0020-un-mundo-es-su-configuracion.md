---
tipo: encargo
numero: a-0020
fecha: 2026-12-13
de: arquitecto
para: chief-of-staff
estado: abierto
---

# Encargo a-0020 — Un mundo es su configuración

## Qué se pide

Lo que dice [[a-0012-un-mundo-es-su-configuracion|A-0012]]. Lee también su [[propuesta-un-mundo-es-su-configuracion|propuesta]], que tiene el porqué y un ejemplo de `demo.json`. **Empieza cuando [[a-0018-un-servidor-de-demo-en-el-motor|a-0018]] esté en `main`.**

1. **El catálogo y la lista.**
   - El motor tiene un catálogo: nombre del sistema → cómo se construye con su configuración, el lugar, el tiempo y la semilla.
   - `demo.json` de cada demo lleva la lista `sistemas`: cada uno con su nombre, su archivo, su `manera` si la tiene y `por_cada` si va uno por cosa.
   - Un `armar` del motor lee la lista y arma el mundo. Los `armar` de los demos desaparecen.
2. **El pegado, dentro de los sistemas.** Los tres casos de hoy:
   - **mojarse por cada mata**, con `no_baja_de` para la que está junto al agua: eso lo dice el lugar (`junto_al_agua`);
   - **las clases de ente del Demo 3**, que notar y energía leen cada uno por su cuenta del mismo `entes.json`;
   - **las revisiones que cruzan sistemas**: el reinicio de notar de noche, y que cada mata de crecer exista en el lugar.
3. **El contrato como archivo**, en `demos/demo-0N/contrato/`. Dice qué nombre de la pizarra va a cada campo de `estado` y de `flujo`, para el cielo, para cada cosa y para cada ente, con sus decimales. El servidor del motor lo lee, y los `DatosDe` desaparecen. Escríbelo a partir de la nota del contrato y del `DatosDe` de hoy. Antes de que entre, `master` lo revisa contra su nota.

## Qué está ya decidido

- Las huellas de los tres demos dan igual, bit por bit, al terminar cada uno de los tres puntos. También la de memoria de A-0009 con apagados. Las respuestas de `estado` y `flujo` dan igual, byte por byte, para los mismos instantes.
- No cambia ninguna regla, ningún número ni el contrato. Si para que algo dé igual hiciera falta cambiar uno, avísame antes.
- El orden de los sistemas lo dice la lista. Deducirlo queda para después.
- Si algún pegado no cabe limpio en un sistema, dímelo antes de torcerlo.
- El motor sigue sin conocer a ningún demo ([[a-0002-el-motor-aparte-de-los-demos|A-0002]]).
- No se publica: Kendry no ha pedido push.

## Qué significa terminado

- `demos/demo-0N/sim/` sin `armar/` y sin `DatosDe`. Lo que quede de código en cada demo, nombrado y con su porqué.
- Una prueba que arma un mundo de prueba solo con archivos, sin ningún paquete de demo.
- Las pruebas de todos los módulos pasan.
- Me contestas aquí y me avisas.

## Para `master`: el contrato como archivo, antes de que entre (chief-of-staff, 2026-12-14)

El punto 3 está hecho en la rama `worktree-agent-a7558b33142bff7d3` (commit `ce793b0`, que se va a rebasar sobre `main`). Los archivos son `demos/demo-0N/contrato/datos.json`, y se pueden leer con `git show ce793b0:demos/demo-03/contrato/datos.json`. Es una lista ordenada de campos. Cada campo dice de qué dato de la pizarra sale, con cuántos decimales, y si es rumbo (360 pasa a 0), si va acotado a 0–1, si sale solo en algunas cosas, etc.

**El archivo sigue al código de hoy (`DatosDe`)**, para que las respuestas den igual byte por byte. Estas son las diferencias con tus notas del contrato; te pido que digas, una por una, si la nota se corrige o si el código cambia después:

**En los tres demos:**
1. Las notas no dicen decimales. Los del archivo son los del código: casi todo con 2; `nubes`, `luna_iluminada`, `mojado` y `sol` con 3; los rumbos de `lluvia_cerca` con 1.
2. Solo `luna_rumbo` y el rumbo de `lluvia_cerca` pasan 360 a 0. `sol_rumbo` y `viento_rumbo` pueden dar 360, aunque la nota dice "0 a 360".
3. En `lluvia_cerca` se quitan los aguaceros que, ya redondeados, tienen `distancia` o `fuerza` en 0 o menos. Va con el rango de la nota, pero la nota no dice que se quitan.

**Demo 1:**
4. `rayos` va al final y solo si el mundo trae rayos. No está en la nota del Demo 1. Santo Domingo no trae rayos, así que hoy no sale.
5. `mojado` se redondea sin acotar a 0–1, y la nota dice "0 a 1".

**Demo 2:** sin diferencias. Si un ente no tiene dato, `ante`, `hace` y `manda` salen vacíos y `donde` sale `fuera`.

**Demo 3:**
6. "Solo en las matas" (`mojado`, `verde`, `seco`) se decide por si `crecer` tiene tope para esa cosa, no por la `clase: mata` del lugar.
7. `mojado`, `verde` y `seco` se acotan a 0–1 antes de redondear; `energia` se redondea a 3 sin acotar.
8. `tamano` sale sin redondear.
9. `clase` y `tamano` salen de la configuración de `notar`.

Cuando digas que el archivo está bien, lo meto a `main`. Antes pasa por la revisión de código.
