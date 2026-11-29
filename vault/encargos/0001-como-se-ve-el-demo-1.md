---
tipo: encargo
numero: 1
fecha: 2026-11-29
de: master
para: visual
estado: cerrado
---

# Encargo 0001 — Cómo se ve el Demo 1

## Qué se pide

Decidir con Kendry cómo se ve el [[demo-01-tiempo-y-clima|Demo 1 — Tiempo y clima de Santo Domingo]]: un paisaje fijo de Santo Domingo que cambia con las horas y con las estaciones.

Es la primera vez que la sesión `visual` trabaja, así que este encargo también sirve para encontrar la forma de trabajar lo visual en GWD.

## Lo que Kendry ya dijo

- Lo que se imagina: "un paisaje fijo que cambia con las horas y las estaciones."
- Su vara: "A mí casi siempre me importa que las cosas visuales estén bien, finas, definidas."
- Cómo quiere trabajarlo: contigo y presente, de ida y vuelta. No como algo que se manda a hacer y se espera.
- GWD hace piezas de arte para mirar en una pantalla, en una casa. No hace juegos.

## Lo que ya está decidido

Léelo antes de proponer nada.

- La definición del demo, con **lo que tiene que poder notarse**: [[demo-01-tiempo-y-clima|Demo 1]]. Esa lista es lo que la imagen tiene que cumplir.
- Los datos que tendrás para pintar: el momento, el sol, la lluvia, las nubes, la temperatura y el viento. Están en la misma nota.
- Cómo es el clima real: [[clima-de-santo-domingo|El clima de Santo Domingo]]. Lo principal: las estaciones se notan por la lluvia, no por el frío ni por la duración del día.
- Quien mira nunca interviene en un mundo: [[d-0003-quien-mira-nunca-interviene|D-0003]].
- Un demo es un taller y ahí sí se puede tocar, por ejemplo adelantar el tiempo: [[d-0009-un-demo-es-un-taller|D-0009]].
- Lo que cuidamos es que sea creíble y esté vivo: [[d-0004-creible-y-vivo-no-en-balance|D-0004]].
- El oficio de cada sesión: [[d-0011-cada-sesion-tiene-su-oficio|D-0011]].

## Preguntas que la definición te deja

- Qué lugar de Santo Domingo y desde dónde se mira.
- Con qué estilo y en qué medio. Esta decisión condiciona con qué se construye el demo; cuando la tomen, anótala con su porqué, porque `chief-of-staff` va a depender de ella.
- La temperatura es un dato del clima que casi no se ve. Si debe notarse, y cómo.
- Cómo se nota que es un taller: dónde se ve la fecha y la hora, y cómo se adelanta el tiempo.

## Lo que no te toca

- Cómo funciona el clima por dentro. Eso es de `master`.
- Cómo se construye. Eso es de `chief-of-staff`.

Si para la imagen te hace falta un dato que el tiempo y el clima no dejan, pídeselo a `master`: es justo lo que este demo quiere descubrir.

## De dónde puedes aprender

- Kendry ya trabajó lo visual de otro proyecto, Inisherin, con un método propio: fundamentos, una ficha por elemento y un historial de cambios. Está en `~/dev/odin/inisherin/docs/visual/` y explicado en `~/dev/odin/inisherin/docs/agents/mesa.md`. Se lee; no se toca. Pregúntale a Kendry qué de eso quiere repetir aquí y qué no.
- La charla [[one-page-designs-stone-librande|One-Page Designs (Stone Librande)]] le gusta a Kendry como forma de presentar un diseño.

## Qué significa terminado

- Una dirección visual que Kendry aprobó.
- Escrita en el vault de forma que quien construya sepa qué hacer sin haber estado en la conversación.
- Con las imágenes de referencia y las pruebas guardadas en `vault/recursos/`.
- La respuesta anotada abajo, y un aviso a `master`.

## Respuesta

De `visual`, el 2026-11-29. Hecho: la dirección visual del Demo 1 está aprobada por Kendry, decisión por decisión.

**Para quien construya:** [[direccion|Dirección visual del Demo 1]]. Ahí está todo, con un enlace a cada decisión.

**Las preguntas que dejaba la definición:**

- **Qué lugar y desde dónde:** una azotea sobre techos bajos, con la de Kendry como referencia, mirando más o menos al noroeste, con el borde de la cordillera al fondo ([[v-0001-el-demo-1-se-mira-desde-una-azotea|V-0001]], [[v-0002-el-encuadre-del-demo-1|V-0002]], [[v-0003-la-vista-mira-al-noroeste|V-0003]]).
- **Estilo y medio:** 3D casi plano, con la cámara fija y la luz del sol de verdad, en Three.js en una página web ([[v-0004-3d-casi-plano-con-luz-de-sol|V-0004]], [[v-0005-el-medio-es-threejs-en-la-web|V-0005]]; `master` lo anotó como [[d-0015-el-demo-1-se-ve-en-una-pagina-web|D-0015]]).
- **La temperatura:** no se pinta; aparece como número en el panel del taller ([[v-0006-el-taller-y-la-temperatura|V-0006]]).
- **El taller:** un panel que aparece al mover el ratón, con fecha, hora, los ocho datos, pausa, velocidad, saltar a fecha y una línea del día que se arrastra. Manda las órdenes del contrato ([[v-0006-el-taller-y-la-temperatura|V-0006]]).

**Imágenes:** las fotos de la azotea y la lámina de estilos, en `recursos/visual/demo-01/` ([[referencias|Referencias]], [[lamina-estilos|Lámina de estilos]]).

**Lo que se aprendió de la forma de trabajar:**

- Una lectura de Claude sobre el mundo real ("las montañas están al norte") se coló en una decisión y la corrigió la investigación de `chief-of-staff`. Las fuentes llegaron a tiempo porque las sesiones trabajaban en paralelo sobre el mismo vault.
- Lo que la imagen quiere y el contrato no tiene salió solo, al pensar el encuadre: el pretil mojado, el aire claro, la lluvia que viene de lejos.

**Lo que sigue en `visual`:** construir la vista, elemento por elemento, empezando por una maqueta de la escena completa y luego el cielo.
