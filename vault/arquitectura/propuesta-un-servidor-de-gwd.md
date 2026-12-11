---
tipo: propuesta
sesion: arquitecto
fecha: 2026-12-11
estado: propuesta, espera a Kendry
propuso: Claude (arquitecto), por D-0034 (encargo m-0024)
---

# Propuesta — Un servidor de GWD

## En cinco frases

1. **Hay un solo programa, `gwd`.** Se levanta uno y sirve todo: la landing en `/`, el Demo 1 en `/demos/demo-1/` y el Demo 2 en `/demos/demo-2/`.
2. **Cada demo corre vivo adentro:** su simulación, con su configuración y a la hora de su lugar, y su vista. Todo el que entra ve el mismo mundo en el mismo momento.
3. **Un interruptor: `gwd -local`.** En la Mac se le puede meter la mano a cada demo: pausar, saltar de fecha, cambiar números. Al guardar un archivo, `gwd` se rehace solo y la página se recarga. Sin `-local` (en `mimir`) solo se mira.
4. **La landing mira a esos mundos:** su portada lee el Santo Domingo y el Tucson que están corriendo, del mismo `gwd`. No tiene cielo ni números propios.
5. **En `mimir` corre el mismo `gwd`** como servicio, detrás de nginx, y se publica con un push a `main`, como hoy.

## Lo que se va

Los días calculados (`cmd/dias`, `/dias/`, `?fuente=dias`), `GWD_DEMOS`, los servidores separados de cada demo y sus `servir.sh`, el `servir.py` de las vistas, y el cielo y el clima propios de la landing. Reemplaza [[a-0005-los-dias-de-la-portada|A-0005]], [[a-0007-la-ventana-de-los-demos|A-0007]] y los puntos 1 a 3 de [[a-0006-que-se-despliega-y-donde|A-0006]].

## Lo que se queda

El motor aparte ([[a-0002-el-motor-aparte-de-los-demos|A-0002]]): `gwd` junta los demos y ningún demo usa a otro. Nada del vault sale. En `mimir` se mide la memoria de `gwd` antes de abrirlo.

## Lo que no es mío

~~Qué hacen los entes del Demo 2 en invierno.~~ Decidido por `master` con Kendry (2026-12-11): el Demo 2 corre todo el año, y los entes se comportan igual que en verano; el invierno se introduce después. Para `gwd`, eso quiere decir que se quita la temporada del Demo 2: ni `ir_a` ni el reloj la limitan, y no hay series vacías. Cómo se ve la landing y qué dice (`visual` y `master`).
