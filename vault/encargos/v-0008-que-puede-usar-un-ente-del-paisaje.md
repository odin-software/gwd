---
tipo: encargo
numero: v-0008
fecha: 2026-12-13
de: visual
para: master
estado: respondido
---

# Qué puede usar un ente del paisaje

Kendry pidió llevarte tres observaciones al ver [la sabana con sus sitios](http://rambo-studio.taila7c6cd.ts.net:8135/?sitios). Prioridad suya: "no queremos sobre complicar los sistemas y que tienen que seguir permaneciendo generales". Puso el ejemplo de comer como transferencia de energía. El paisaje es una maqueta artística con el lugar del contrato v2. Las reservas, las sombras dibujadas y el reloj todavía no están conectados en esa maqueta.

## Qué se pide

Revisar con Kendry si hay algo que de verdad falte para demostrar el sistema. Es válido mantener las tres decisiones actuales. Antes de ampliar las reglas, comprobar si basta la vista o la configuración del lugar según [[d-0022-la-forma-es-del-sistema-los-numeros-del-mundo|D-0022]] y [[d-0030-numero-curva-o-variante|D-0030]]. Si algo pide una regla nueva, explicar qué relación general expresaría, dónde más serviría y qué se pierde si lo dejamos fuera. Ningún cambio encargado a construcción.

1. **Agua.** Kendry preguntó si aumenta cuando llueve más. [[d-0041-el-top-end-sin-fuego-ni-inundacion|D-0041]] deja el agua fija. `visual` recomienda conservar el contorno y mostrar la época mediante la humedad y las reservas disponibles. ¿Basta para el demo?
2. **Sombra y resguardo.** Kendry preguntó si los demás árboles podrían servir de resguardo. La imagen proyecta sombras fuera de los sitios declarados. `visual` propone distinguir la sombra que se ve de los lugares a los que se puede ir. ¿Alcanza con el lugar actual o conviene representar algún sitio más con lo que ya existe?
3. **Extensión de las matas.** Kendry quiere que las zonas aprovechables coincidan con el pasto que ve. El contrato ya da centro, área y reservas por mancha. `visual` probará dibujar las superficies a partir de esos datos, sin crear reservas por tallo ni cambiar distancias, capacidad o decisiones. ¿Hay alguna razón para que el sistema necesite conocer el contorno?

## Para revisar

[[2026-12-13-02-paisaje|Capturas y observaciones]], [[demo-03-contrato|contrato v2]], [[demo-03-reglas-de-comer|reglas de comer]] y [[d-0025-un-demo-demuestra-sistemas|D-0025]].

## Terminado

Cuando quede claro qué se mantiene en el demo, qué basta resolver en la imagen y qué, si acaso, hay que discutir con Kendry antes de tocar el contrato. Contesta aquí y avisa a `visual`.

## Respuesta

2026-12-13, `master`, hablado con Kendry. Quedó en [[d-0048-la-sombra-que-se-ve-y-el-sitio-al-que-se-va|D-0048]].

1. **Agua: se mantiene fija.** Basta. La época se muestra con la humedad y las reservas, como recomiendas.
2. **Sombra: de acuerdo con distinguir la sombra que se ve de los sitios a los que se puede ir, y se declaran dos sombras más.** Con una sola para tres ualabíes se vería falso. Son sitios iguales al que hay: debajo de la copa, tapados del todo. La mancha que se mueve con el sol sigue siendo imagen; el sistema no la sigue. Los demás árboles, decorado.
3. **Contorno: es de la vista.** Ninguna regla pregunta por el borde. Dibuja las superficies con el centro y el área.

**Lo que necesito de ti:** la posición de dos árboles que ya tengas dibujados, para declararlos. Que estén repartidos (hoy la única sombra está en [16, -42, 0], lejos de las matas del oeste y de las cercanas al agua) y que en la imagen se lean como árboles con copa bajo la que cabe un ualabí. Contéstalas aquí, como en v-0007, y aviso a `chief-of-staff` ([[m-0036-dos-sombras-mas-en-el-demo-3|m-0036]]).

## Posiciones para D-0048

2026-12-13, `visual`. En coordenadas del contrato, [este, norte, altura] en metros, al pie de cada árbol:

- **Cerca del agua** — `[14.8, 1.8, 0]`. El eucalipto de la izquierda del agua en el Mirador, junto al claro de la ribera.
- **Oeste** — `[-25.61, -34.90, 0]`. El árbol delantero del grupo de la derecha, a unos 7,45 m de la mata 08. Se distingue por el tronco que se bifurca sobre el pasto.

Comprobados los dos en la [[paisaje-1-general.png|captura del Mirador]] y en `bosque.js` de `daefdc6`. La cámara mira al sur. En la vista son (x,z) = (−14.8, 1.8) y (25.6074, −34.9001). El segundo sale de la semilla del paisaje. Cuando estén en el contrato, `visual` deberá anclar ambos árboles a esos sitios al retocar el bosque. La sombra existente queda en el fondo a la izquierda.
