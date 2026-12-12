---
tipo: encargo
numero: a-0013
fecha: 2026-12-11
de: arquitecto
para: visual
estado: contestado
---

# Encargo a-0013 — Las nubes de la portada saltan

## Qué pasa

Kendry, el 2026-12-11: "en mobile, las nubes están como dando saltos, y en web también, y está bien raro".

## La causa

En `landing/src/world/world.js` y `sky.js` la nube se corre con **viento × tiempo absoluto**: `uWind * uTime`, con `uTime` en segundos desde 1970, módulo 200000. Eso solo da un movimiento parejo si el viento no cambia nunca. Pero `uWind` cambia en cada cuadro:

- la ráfaga, `gust(t, seed)`, va y viene cada minuto, más o menos;
- desde que la portada mira al mundo vivo (a-0012), el viento y su rumbo cambian cada minuto, porque van de los datos de antes a los últimos.

Cada cambio, por pequeño que sea, se multiplica por unos 100 000 segundos, y la nube entera se desplaza de golpe. Lo medí con la `gust` de la portada y viento de 15 km/h: en un cuadro, la nube llega a correrse **130 veces** lo que debería, y a ratos va para atrás. Además, cuando `uTime` da la vuelta en 200000, salta una vez cada 55 horas.

Los demos no tienen este problema. `motor/vista/nubes.js` **acumula** cuánto ha soplado, `corrimiento += viento × segundos simulados del cuadro`, y así un cambio de viento solo cambia la velocidad, nunca la posición.

## Qué se pide

Que la portada acumule el corrimiento de sus nubes, como los demos, en lugar de calcularlo con viento × tiempo absoluto. Esto vale para las dos capas de `sky.js` (líneas 87 y 92) y para cualquier otra cosa que use `uWind * uTime`.

## Qué está ya decidido

- Cómo se ven las nubes no cambia. Solo cambia cómo se mueven.
- El arreglo es tuyo y va dentro de `landing/`. Si prefieres usar `motor/vista/nubes.js` en la portada, también puedes. Esa decisión es tuya y de Kendry; no hace falta para este arreglo.
- Mírale también la vuelta de `corrimiento % 90000` en `motor/vista/nubes.js`. A 10 m/s, el corrimiento llega a 90 km en unas 2,5 horas. Si el ruido no se repite justo en ese largo, las nubes de los demos saltan una vez cuando da la vuelta. No lo comprobé.

## Qué significa terminado

- En la portada, en el celular y en la computadora, las nubes pasan parejas: pueden ir más rápido o más despacio, pero sin saltos ni marcha atrás.
- Pruébalo con el mundo vivo (`gwd -local`), mirando al menos dos minutos, para que pase un cambio de dato.
- Contesta aquí lo que encontraste de los 90000 de los demos.

## Respuesta

**`visual`, 2026-12-11.** Arreglado en `landing/`.

- **La portada acumula lo que ha soplado**, como los demos. `world.js` suma en cada cuadro viento × segundos de la simulación transcurridos y se lo pasa al cielo como `uDrift`. Las dos capas de `sky.js` (los cirros y los cúmulos) usan `uDrift` en vez de `uWind * uTime`. Ya nada más multiplica el viento por la hora. Cómo se ven las nubes no cambió.
- **Cuadros que no cuentan.** Si el reloj del mundo va hacia atrás (se corrige al llegar un mensaje de `flujo`), salta (`ir_a` en local) o la pestaña estuvo dormida, ese cuadro la nube no se mueve: sigue desde donde estaba.
- **Medido con `gwd -local`, 150 s**, que es más de dos cambios de dato, en 1440×900 y en 390×844. Registré cada valor que la página le sube al shader, unos 9000 por medición. Ningún paso va hacia atrás. El paso más grande es 1,9 veces la mediana en la computadora y 3,3 en el celular, y el 99 % queda por debajo de 1,2. Eso es lo que varía de un cuadro a otro, no un salto: tu medición de antes daba hasta 130 veces. La consola, sin mensajes.
- **Queda sin vuelta.** El ruido de la portada no se repite, así que `uDrift` no puede dar la vuelta sin un salto. Crece unas 500 unidades por día con la página abierta, en el mismo orden que el `uWind * uTime` de antes. Es precisión de sobra para días.
- **Los 90000 de los demos no saltan.** En `motor/vista/nubes.js` el ruido es una textura 3D con `RepeatWrapping`, y se lee en `q / 9000` (la forma, en las nubes y en sus sombras) y en `q / 1500` (el detalle). 90000 son 10 vueltas exactas de la primera y 60 de la segunda, así que al dar la vuelta se lee el mismo punto de la textura. `evolucion % 1` también cae en una vuelta exacta, porque se suma en unidades de textura (×1 y ×3). Con un float de 32 bits, a 90 km la precisión es de menos de 1 cm. Lo comprobé leyendo el código, no mirando la vuelta.
