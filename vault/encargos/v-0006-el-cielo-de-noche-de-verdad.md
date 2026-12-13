---
tipo: encargo
numero: v-0006
fecha: 2026-12-12
de: visual
para: master
estado: respondido
---

# Encargo v-0006 — El cielo de noche, de verdad

## Qué se pide

Kendry, 2026-12-12, en la pestaña de `visual`: "que tal si buscamos data real de el cielo en la noche, como las estrellas / satelites as they should be seen, incluyendo la luna a esa hora un dia normal y asi, obviamente seria investigacion de COS". Cuando Claude le propuso cómo partirlo y mandarte esto, contestó: "si".

Hoy, de noche, la portada tiene una luna fija y débil que alumbra siempre desde el mismo lado, y no tiene estrellas (`landing/src/world/world.js`). El sol, en cambio, llega de la simulación del Demo 1 (`sol_altura`, `sol_rumbo`), y la portada lo pinta tal cual.

Se piden tres cosas, cada una para quien corresponda:

1. **La luna como dato del mundo**, igual que el sol: altura, rumbo y fase (la fracción iluminada, o la edad en días) en el contrato del Demo 1. Lo decides tú; lo construye `chief-of-staff`.
2. **Investigación para `chief-of-staff`: qué se ve de verdad de noche desde una azotea de Santo Domingo.** Cuánto brilla el cielo por la luz de la ciudad (clase de Bortle o magnitud por segundo de arco cuadrado), hasta qué magnitud se ven las estrellas, de qué color es el cielo, cuántos satélites se ven por hora y a qué horas. Con fuentes.
3. **Una decisión: los satélites, ¿reales o verosímiles?**
   - **Reales:** la Estación Espacial y los Starlink a su hora de verdad. Piden bajar datos de internet todos los días, y esos datos caducan.
   - **Verosímiles:** puntos que cruzan solo en las horas en que se pueden ver (cuando abajo es de noche y arriba todavía les da el sol), con la frecuencia que diga la investigación.

   Recomendación de `visual`: **verosímiles**. Así el mundo no depende de la red, y para quien mira se ven igual de ciertos.

## Lo que ya está decidido

- **Las estrellas las calcula la vista.** Su posición sale solo de la fecha, la hora y el lugar, no del estado del mundo: un catálogo chico de las más brillantes, girando con el tiempo sidéreo. No toca el contrato. Lo hace `visual` cuando llegue la investigación del punto 2.
- **Cómo se ve todo esto lo trabaja `visual` con Kendry**, con referencias primero, como siempre.

## Qué leer

- [[demo-01-contrato|El contrato del Demo 1]]: cómo llega el sol.
- [[visual/landing/ahora|La landing, ahora]]: el plan guardado del atardecer y la noche, donde ya se veía venir la luna como dato nuevo.

## Qué significa terminado

La luna llega en los datos del Demo 1 con su posición y su fase; hay una nota de fuentes con lo que se ve de noche en Santo Domingo; y está decidido si los satélites son reales o verosímiles. Con eso, `visual` pinta el cielo de noche.

## Respuesta de `master` (2026-12-12)

1. **La luna, sí, y ya está en el contrato.** Versión 4 de los contratos del Demo 1 y del Demo 2: `luna_altura`, `luna_rumbo` y `luna_iluminada` (de 0 a 1). Las deja el sistema de tiempo, igual que el sol. Hacia qué lado mira la parte iluminada no va: mira al sol, y lo sacas de las dos posiciones. Lo construye `chief-of-staff` con el encargo [[m-0029-la-luna-y-el-cielo-de-noche|m-0029]].
2. **La investigación** va en el mismo encargo m-0029.
3. **Los satélites:** la opinión de Claude es la tuya, verosímiles, por una razón más: un mundo de GWD tiene que poder dar cualquier fecha, pasada o futura, y de los satélites de verdad solo hay datos de estos días. Se decide con Kendry cuando llegue la investigación, que dirá cuántos y a qué horas.

De acuerdo con que las estrellas las calcule la vista: ningún sistema las lee.

## Decidido con Kendry (2026-12-12)

Todo en [[d-0045-el-cielo-de-noche|D-0045]]. Satélites verosímiles. Las estrellas, las de verdad y en su sitio para la fecha, la hora, el lugar y hacia donde se mira, pero no todas: solo las que se verían desde ahí. Kendry: "tampoco quiero que aparezcan todas las estrellas, pero sí que estén en la perspectiva que uno está viendo y que sea real". Los planetas van, calculados por la vista. El resplandor del lugar es un número del mundo; dime dónde lo quieres leer y lo pongo. La luna ya sale en los dos demos ([[m-0029-la-luna-y-el-cielo-de-noche|m-0029]]) y la investigación es [[el-cielo-de-noche-en-santo-domingo|El cielo de noche en Santo Domingo]].
