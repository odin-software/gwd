---
tipo: visual-historial
demo: 2
fecha: 2026-12-09
elemento: lagartos
---

# 2026-12-09 — Los lagartos con esqueleto, primera pasada

Kendry aprobó cómo se ven y cómo se mueven ([[v-0014-los-lagartos|V-0014]]). Esta es la primera pasada en una página de prueba (`demos/demo-02/vista/prueba-lagartos.html`), con los dos lagartos en grande sobre una piedra y el suelo.

**Cómo está hecho** (`lagarto.js`):

- **El cuerpo** es una cadena de 18 puntos. La cabeza va por el camino y cada punto sigue al anterior, así la columna dobla sola en las curvas. Al caminar, además, ondula de lado.
- **Cada pata** es muslo y pierna, resueltos con cinemática inversa de dos huesos. El pie se queda plantado hasta que el cuerpo lo deja atrás, y pisa en pares diagonales.
- **La piel** es un tubo que se rehace en cada cuadro alrededor de la columna, con el color por tramos.
- **La altura** sale de la superficie real: un rayo hacia abajo, contra las piedras y el suelo.

## Lo que se vio mal y se arregló

| | |
|---|---|
| ![[esqueleto-1-normales-al-reves.jpg]] | ![[esqueleto-2-patas-de-zanco.jpg]] |
| Casi negros y grisáceos: la piel tenía las normales hacia adentro, por el orden de los triángulos. Se invirtió. | Patas de zanco. La cadera salía de un lado y el pie caía del otro, así que la pata cruzaba por debajo del cuerpo. Se corrigió el signo. Además, el cuerpo se alzaba con calor de gusto: un lagarto que se asolea va con la panza contra la piedra, y solo se alza pasado el calor que le gusta. |

## Cómo queda

![[esqueleto-3-primera-pasada.jpg]]

- **Arriba a la izquierda**, asoleándose: el chuckwalla pegado a la piedra y el espinoso en el suelo.
- **Arriba a la derecha**, desplegando: el espinoso hace lagartijas y se aplana de lado, enseñando el azul; el chuckwalla se alza y cabecea.
- **Abajo a la izquierda**, caminando: baja de la piedra.
- **Abajo a la derecha**, a la distancia de la escena.

## Lo que falta

- La cola cuelga recta por las caras empinadas.
- La cabeza del chuckwalla en la grieta no está hecha.
- No se ha visto en la escena del Demo 2: `lagartos.js` sigue con los lagartos provisionales.

## Segunda vuelta, con lo que señaló Kendry

Kendry: "en la piedra el grande a veces se mete", "el chiquito tiene el cuerpo un poco separado", "overall el movimiento en sí está bueno", "la cabeza de ambos hay que mejorarlas un poco, que parezcan más lagartos", "la textura del cuerpo ayudaría también, no overdone pero sí".

| Lo que se veía | Por qué | Qué se cambió |
|---|---|---|
| El grande se metía en la piedra. | El cuerpo se levantaba de la superficie hacia arriba, no por su normal: en una cara empinada, la panza quedaba dentro. La columna se medía en planta, así que en la cuesta se estiraba y la piel cortaba las aristas. | El cuerpo se levanta por la normal. La columna mide en 3D y se vuelve a apoyar. La curva se reparte entre varias vértebras. Nunca baja de lo que tiene justo debajo. |
| Al chico se le separaba el cuerpo al desplegar. | Se aplanaba de lado, pero las caderas seguían igual de anchas, y la lagartija lo subía más de lo que alcanzaban sus patas. | Las caderas usan el ancho de ese momento, y la lagartija no pasa del largo de las patas. |
| Las cabezas no parecían de lagarto. | Eran el principio del tubo del cuerpo. | Una cabeza aparte, en cuña: quijadas anchas, cráneo plano, hocico en rampa, línea de la boca y ojos chicos, metidos. El azul del espinoso, solo debajo de la garganta. |
| Sin textura. | — | Escamas con relieve: granos finos en el chuckwalla y escamas en punta con quilla en el espinoso. Además, las V oscuras del lomo del espinoso, motas claras en el chuckwalla y bandas tenues en las colas. Los pies llevan dedos. |
| De cerca, el chuckwalla era un cojín. | Le había dado 12 cm de ancho. | Unos 8 cm, como el real. |

La piedra de prueba era un huevo con alero en la base, que no se parece a los peñascos del rincón. Ahora es un domo medio enterrado.

| | |
|---|---|
| ![[esqueleto-4-cabezas.jpg]] | ![[esqueleto-5-sobre-la-piedra.jpg]] |
| Las cabezas nuevas, de cerca, y el espinoso desplegando. | El chuckwalla subiendo y bajando la piedra: ya no se mete. |

![[esqueleto-6-espinoso-caminando.jpg]]

**Lo que queda.** En los giros muy cerrados, las patas de atrás se enredan un momento. Y de cerca, el cuerpo es un tubo liso: a la distancia de la escena no se nota.

## Tercera vuelta: el chuckwalla parecía armadillo

Kendry: "más que lagarto, el de arriba parece como un armadillo; el chiquito sí se ve bien lagarto like".

Comparado con las fotos del grupo A:
- **Las patas.** El real las tiene largas y fuertes, con los codos afuera, a la vista, y oscuras. El nuestro tenía patas cortas metidas bajo un caparazón.
- **La cabeza.** La del real es grande y en cuña, con quijadas pesadas. La nuestra era chica y redonda.
- **El color.** En el real, el negro tapa la cabeza, el cuello, los hombros y las cuatro patas, y entra en el óxido como manchas. El nuestro tenía bloques limpios de color, que leían como un caparazón.
- **El tronco.** El real se angosta hacia los hombros; el nuestro era una hogaza.

Se cambió todo eso:
- patas más largas y gruesas, todas oscuras;
- cabeza más grande y en cuña;
- tronco que se angosta hacia los hombros;
- el negro y el gris de las caderas, que se meten en el óxido como manchas finas.

También se tapó un agujero en la nuca: el tubo del cuerpo quedaba abierto detrás de la cabeza y se veía el fondo.

| Referencias | Ahora |
|---|---|
| ![[esqueleto-7-chuckwalla-referencia.jpg]] | ![[esqueleto-7-chuckwalla-nuevo.jpg]] |

## Cuarta vuelta: los pies, y las patas al desplegar

Kendry: "falta que arreglemos los pies de ambos. Y cuando están desplegados, las piernas como que se quedan donde no es".

**Las patas se cruzaban por debajo del cuerpo.** Era el mismo error de signo de la primera vuelta: al reescribir el archivo en la segunda, volvió a entrar. La cadera salía de un costado y el pie caía del otro. Mientras el lagarto está plano casi no se nota; al alzarse, se nota mucho. Regla para no repetirlo: la cadera y el pie sacan el "afuera" del mismo cálculo, y el comentario en el código lo avisa.

Además:
- **Codos y rodillas.** El codo apunta atrás y la rodilla adelante, como en los lagartos; antes doblaban hacia cualquier lado.
- **Al desplegar.** Con el cuerpo alzado, el pie se acerca al cuerpo y las patas quedan casi rectas.
- **Los pies.** Una palma y cinco dedos finos en abanico; atrás, el cuarto dedo es el más largo. Antes eran cuatro palitos que salían de un punto, como un rastrillo. Los de adelante apuntan adelante y afuera; los de atrás, afuera.
- **El chuckwalla al desplegar.** Se infla menos y se alza menos que antes.

| Antes (de frente, desplegando) | Ahora |
|---|---|
| ![[esqueleto-8-patas-cruzadas.jpg]] | ![[esqueleto-8-pies-y-patas.jpg]] |
