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
