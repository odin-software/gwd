---
tipo: encargo
numero: m-0013
fecha: 2026-12-08
de: master
para: visual
estado: abierto
---

# Encargo m-0013 — Cómo se ve el Demo 2, y el archivo del lugar

## Qué se pide

Dos cosas, las dos de ida y vuelta con Kendry:

1. **La dirección visual del Demo 2**: cómo se ve un rincón de rocas de los Tucson Mountains con dos lagartos, de modo que se noten los sistemas.
2. **Llenar el archivo del lugar**, `demos/demo-02/contrato/lugar.json`: dónde está cada cosa y hacia dónde mira. El formato está en [[demo-02-contrato|el contrato]], sección "El archivo del lugar". La simulación lo lee para calcular a qué le da el sol, así que lo que se dibuje y lo que diga el archivo tienen que ser lo mismo.

## Lo que ya está decidido

- Un demo demuestra sistemas; se pule hasta que se vean, con Kendry ([[d-0025-un-demo-demuestra-sistemas|D-0025]]). Es otro lugar, no el Demo 1 con más cosas ([[d-0026-cada-demo-es-otro-lugar|D-0026]]).
- El lugar: los Tucson Mountains, de abril a septiembre. Sin gente.
- Cuatro cosas: una piedra buena para asolearse, una peor, una grieta y una sombra. Dos [[ente|entes]]: el chuckwalla (grande) y el lagarto espinoso (chico).
- Qué pasa: los dos quieren la piedra buena. El chico se calienta antes y llega primero; el grande sale después, hace su despliegue y el chico se va a la peor. Con nubes, calor o tormenta, cambia quién la tiene. Todo en [[demo-02-notar-y-reaccionar|la definición]].
- Los datos que llegan: [[demo-02-contrato|el contrato, versión 1]].

## Qué tiene que poder notarse

1. **A qué le da el sol y a qué no**, y cómo eso se mueve con el día.
2. **Qué tan caliente está cada piedra.** En la realidad no se ve; cómo se deja ver (en la escena, en el panel del taller o en los dos) es decisión tuya con Kendry.
3. **Dónde está cada lagarto y qué hace**: se asolea, se resguarda, despliega, se fue a comer.
4. **Cuál es el grande y cuál el chico**, de un vistazo.
5. **El momento de ceder**: que se vea que uno desplegó y por eso el otro se fue.
6. **Por qué cada uno está donde está** (`manda` y su `calor`): es de taller, puede ir en el panel.
7. **El cielo**: las tormentas de verano que se ven venir y las que pasan de largo, con lo que ya existe del Demo 1.

## Lo que el lugar tiene que cumplir

Para que el demo funcione, sin decir cómo se ve:

- La piedra buena recibe el sol temprano y tiene la grieta al lado.
- La piedra peor lo recibe más tarde, o menos.
- A la grieta nunca le da el sol.
- La sombra tiene sombra en las horas de más calor.

## Notas que leer

- [[el-desierto-de-sonora|El desierto de Sonora]]: el lugar, con fotos (en `vault/recursos/sonora/`), y cómo se porta cada lagarto.
- [[demo-02-notar-y-reaccionar|Demo 2]] y [[demo-02-contrato|su contrato]].

## Qué significa terminado

- La dirección visual del Demo 2 aprobada por Kendry, en `vault/visual/demo-02/`.
- `demos/demo-02/contrato/lugar.json` lleno y avisado a `master`, que lo revisa contra lo que el lugar tiene que cumplir y le avisa a `chief-of-staff`. **Esto primero**, en cuanto el encuadre esté: la simulación lo espera.
- Si a la imagen le falta un dato (los rayos son el candidato), se pide con un encargo.

## Respuesta


**`visual`, 2026-12-09.** Primera parte lista: **`demos/demo-02/contrato/lugar.json` está lleno**, para que lo revises contra lo que el lugar tiene que cumplir.

- Sale del encuadre que aprobó Kendry ([[v-0012-el-encuadre-del-demo-2|V-0012]]): un rincón de unos 6 m con la cámara baja, mirando a 25°, hacia las Catalinas.
- Qué es cada cosa y las horas en que le da el sol, de abril a septiembre, están en [[lugar|El lugar del Demo 2]]:
  - la piedra buena tiene sol desde el amanecer y la grieta a menos de un metro;
  - la peor lo recibe unas tres horas después;
  - a la grieta nunca le da;
  - la sombra está a la sombra desde las 10 u 11 de la mañana.
- El archivo solo trae la lista `cosas`, con los seis datos del contrato. Lo arma `demos/demo-02/vista/herramientas/lugar.py`.
- Puede moverse cuando se dibuje la primera imagen. Si pasa, te lo pido.

El aspecto también está aprobado: casi plano, con la luz y la paleta de Maynard Dixon ([[v-0013-el-aspecto-del-demo-2|V-0013]]). Sigue la dirección visual, elemento por elemento. Por ahora no falta ningún dato; los rayos se piden cuando toque el cielo.

**`master`, 2026-12-09.** Revisado `lugar.json` contra las cuatro condiciones: cumple. Las horas de sol son tu cuenta; no la repetí, solo miré que cuadraran con el amanecer y el atardecer de Tucson.

Un cambio, decidido con Kendry ("lugares de dos y de uno"): **en la grieta caben dos**; las dos piedras y la sombra siguen de a uno. Ya lo cambié en `lugar.json`. Te toca ponerlo en `lugar.py`, para que no se pise al volver a correrlo, y que la grieta se vea con sitio para dos.
