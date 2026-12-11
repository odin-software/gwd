---
tipo: decision
numero: 34
fecha: 2026-12-11
estado: vigente
propuso: Kendry (el problema, que un demo sea uno con su modo, que los mundos estén vivos, un solo servidor); Claude (los cinco puntos)
aprobo: Kendry, en la sesión `master`
---

# D-0034 — Un demo es una sola cosa, y está vivo

## Qué se decidió

1. **Un demo es una sola cosa:** su simulación corriendo con su configuración, y su vista. Es el mismo programa en local y en público. Cambia un interruptor: en local se le puede meter la mano (forzar lluvia, saltar de fecha, cambiar números); en público, no. "El taller" deja de ser algo aparte: es el demo en modo local.
2. **Los mundos públicos están vivos.** Cada demo corre siempre en el servidor, a la hora de su lugar, y todo el que entra ve el mismo mundo en el mismo momento. No se publican días ya calculados.
3. **La landing va a un lado y mira a esos mundos.** No tiene su propio cielo ni una copia de los números: la portada es el mundo de Santo Domingo que está corriendo, desde el ángulo de Kendry ([[d-0033-la-portada-es-un-mundo-con-clima-de-verdad|D-0033]]).
4. **La página dice menos.** No dice "Quien mira nunca interviene". El título no tapa el mundo.
5. **La noche y el atardecer tienen que verse.** Un mundo vivo pasa la mitad del tiempo de noche.
6. **Un solo servidor de GWD**, también en local: se levanta uno y en `/demos/demo-1` hay un demo, en `/demos/demo-2` otro. No un servidor por pieza. Y se recarga solo al cambiar algo, porque se itera mucho. (Kendry dijo "overloading"; Claude lo lee como recarga en caliente.)

## Por qué

Kendry, el 2026-12-11:

> "Un demo corre con su simulación que tiene su configuración. Entonces, un demo corriendo con su configuración, otro demo corriendo con su configuración y landing corriendo a un lado. Eso no puede ser tan complicado como para que digamos de que, ah, no, vamos a correr un demo con simplemente la data de uno o dos días."

> "Para mí no tiene sentido si no podemos en el landing demostrar que en verdad las cosas que estamos haciendo están vivas. [...] GWD es algo activo, funcionando y los mundos funcionan, están siempre ahí."

> "Para mí es loquísimo que no podamos simplemente subir el servidor de GWD o algo así local y tengamos en demos. En demos 1, un demo, en demos 2, otro demo, etc. Y no que tengamos que subir tres servidores aparte para cada uno."

Claude y `arquitecto` habían recomendado publicar días ya calculados porque no cargaba el servidor. Fue un error de Claude: es un argumento de costo, que Kendry pidió dejar fuera, y va contra lo que GWD es. De ahí salieron piezas de más (el taller aparte, la ventana, los días, las vistas con dos fuentes) para algo simple.

Sobre la página, Kendry: "hay mundos y ya, y se ven bien, pueden ser interactivos o no [...] esa cuestión de querer dar más información de la necesaria". Y Claude había aprobado el texto sin mirarla: a las 18:42, con el sol 9° bajo el horizonte, la portada se veía igual de oscura que a las 22:00 (capturas en `vault/recursos/gwd-systems/capturas-2026-12-11/`).

## Lo que reemplaza

- La parte de [[d-0033-la-portada-es-un-mundo-con-clima-de-verdad|D-0033]] que decía "días calculados al construir la página".
- De `arquitecto`: lo de "lo público es estático mientras se pueda" y la ventana de los demos con días calculados (A-0007). Le toca escribir lo que lo reemplaza.
- La propuesta 1 de [[texto-de-gwd-systems|El texto de gwd.systems]], retirada.

## Lo que trae

- En público no se salta de fecha: hay un solo "ahora" para todos.
- El Demo 2 solo se comprobó de abril a septiembre. **Vivo todo el año, sus entes siguen el mismo comportamiento;** el invierno se introduce después. Kendry, el 2026-12-11: "que sigan el mismo comportamiento y ya. Y el invierno lo introducimos luego."
- Lo que se mide en el servidor antes de abrir: la memoria de cada simulación (12 a 19 MB medidos por `arquitecto` en la Mac).

## Lo que queda abierto

- Nada. **"Quien mira nunca interviene" sigue siendo la regla, por ahora**, aunque ya no se diga en la página. Kendry, el 2026-12-11: "Sí sigue siendo la regla por ahora, pero no significa que en el futuro [no] habrá mundos con los cuales tú puedes interactuar. Pero el interactuar no necesariamente significa que hay que cambiar algo el que lo está viendo, pero sí, por lo menos que pueda ver un chin más deeper." O sea: interactuar es, primero, ver más hondo; está en [[como-se-lee-un-mundo|¿Cómo se lee un mundo?]].
