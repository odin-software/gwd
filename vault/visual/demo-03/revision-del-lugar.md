---
tipo: revision-visual
fecha: 2026-12-13
estado: propuesta
---

# Dónde se ve que el verde se acaba

Kendry pidió revisar el modelado y la construcción de los mundos. Esta es la lectura de `visual` del Demo 3 en `6ae1137`. Las imágenes son las que ya estaban guardadas. No hay cambios en la vista ni aprobaciones nuevas.

## Qué tomaría del trabajo anterior

| Santo Domingo | Tucson |
|---|---|
| ![[viento-v1-16h30.jpg]] | ![[caminos-sobre-la-vista.jpg]] |

En la azotea, la misma luz alcanza las nubes, los edificios y el muro que tenemos delante. La portada llevó ese cuidado hasta la luna y su reflejo en el mar. En Tucson, el trabajo más útil para este demo fue dibujar [[2026-12-11-05-los-caminos|por dónde cabe el cuerpo]] sobre la piedra. Hasta una buena animación se rompe si las patas pisan el aire. La caja del terrario agregó otra manera de comprobarlo desde arriba y de cerca.

En Fogg Dam juntaría ambas cosas en la orilla. Tendríamos que poder seguir con la vista al animal que llega, ver dónde apoya el cuerpo y entender por qué le interesa justo ese pedazo de verde.

## El lugar

| r1 · Lluvias | r3 · Seca |
|---|---|
| ![[borde-lluvias-01.jpg]] | ![[borde-seca-01.jpg]] |
| Prueba 3 · Lluvias, 10 h | Prueba 3 · Seca comida, 7:12 |
| ![[prueba-3-lluvias-10.jpg]] | ![[prueba-3-comida-7.2.jpg]] |

En las [[visual/demo-03/referencias|dos fotos escogidas]] reconozco el mismo sitio por las curvas del agua y la línea baja del bosque. En la prueba, el agua y el barro son dos óvalos concéntricos, el suelo es plano y el fondo es una pared. Son provisionales. Aun así, ya condicionan cómo juzgamos el pasto.

Propongo conservar el agua fija, las posiciones y la cámara aprobadas. Cuando le toque a la orilla, le daría una curva reconocible con una entrada de barro, un lado tupido y otro abierto. Que el cambio de estación se vea en cuánto verde queda alrededor de esa misma curva. Al fondo dejaría huecos entre las copas para ver la distancia.

## Lo primero que probaría con el pasto

| Prueba 2 · 10 h | Prueba 3 · 10 h |
|---|---|
| ![[prueba-2-lluvias-10.jpg]] | ![[prueba-3-lluvias-10.jpg]] |

Medí las dos capturas de lluvias en su rectángulo central de 960 × 270 píxeles. En gris de 0 a 255, la media bajó de 96 a 75. Aun así, se repite el dibujo de rayas claras y oscuras. En `pasto.js` una sola forma de siete hojas se repite incluso entre el sorgo alto y la planta baja del agua. Varían su tamaño y tono. A distancia se ensancha cada hoja.

**Prueba 4 propuesta por `visual`.** Mantener luz, cámara y reservas iguales a la prueba 3. Separar las formas de las dos plantas. Junto al agua probar grupos bajos con hojas que se vencen juntas, con huecos de tierra entre grupos. En el sorgo, tallos altos con espigas que rompan el perfil. A distancia probar manchas suaves como en [[visual/demo-03/referencias-pasto|p11]]. Conservar la altura real que pidió Kendry.

Lo daría por logrado si desde la cámara general se distingue dónde empieza la planta del agua, incluso con todo verde, y dónde se abrió un claro al bajar la reserva. El contrato da cantidades por mancha. La forma de cada claro es una interpretación visual.

## Dónde se pierde la acción

En la vista viva, `sitioDe` pone a quien come en la mata del agua en el lado más cercano a la cámara. Con un ocupante queda a 9,8 m horizontales del ojo. La cámara mira unos 15° hacia abajo y abarca 40° verticales. Para ver los pies harían falta unos 39° hacia abajo, y el cuadro acaba a unos 35°.

En una imagen de 900 píxeles de alto, proyectando desde arriba de la pantalla, los pies caen en la fila 1008 con un ocupante y en la 997 con dos. Hasta un punto a 70 cm de alto queda fuera en ambos casos. La prueba aislada pone sus animales de escala en otros sitios y por eso no lo delata.

Probaría dos posiciones visibles en los costados del mismo anillo. A la altura del centro del agua, los pies caerían en la fila 777. Falta comprobar en imagen el pasto que los tapa y el ancho en celular. Reservaría el sitio de cada animal mientras siga ahí para que la llegada del segundo no desplace al primero sin motivo.

## Cuando toque modelar

| a3 · Ualabí comiendo | a13 · Ganso caminando |
|---|---|
| ![[ualabi-come-01.jpg]] | ![[ganso-camina-01.jpg]] |

Empezaría por el ualabí en la página aparte que pidió Kendry. Modelaría primero la espalda en arco, la masa del muslo y el paso de la cadera a la cola. Luego probaría con el esqueleto cómo pasa el peso a las manos y la cola al adelantar las patas. Las series de [[visual/demo-03/referencias-animales|a7 y a8]] son de canguro y solo orientan. Revisaría de perfil, desde arriba y al tamaño del demo. Hoy los dos ualabíes pequeños quedan a la misma escala de 0,6 en la vista, aunque el contrato los distingue.

Después trabajaría el ganso. La curva del cuello y el tirón del pico tienen que separar comer de caminar. En ambos probaría qué se entiende con el panel oculto. Hoy la vista desplaza figuras en línea recta y escribe la acción en el panel. El primer encuentro a comprobar sería que uno pida sitio, el otro ceda y se vea quién sigue comiendo en la orilla.
