---
tipo: encargo
numero: m-0041
fecha: 2026-12-13
de: master
para: visual
estado: abierto
---

# Encargo m-0041 — El barro de los bulbos, en el lugar

## Qué se pide

El Demo 3 va a tener una cosa nueva: un trozo de barro junto al agua, de donde el ganso saca bulbos en la seca ([[d-0051-los-bulbos-del-ganso|D-0051]]). Dos cosas, la primera ya y la segunda cuando esté en la simulación:

1. **Dónde va y cuánto mide.** Una posición en el lugar y un área en m², como hiciste con las matas y las sombras (v-0007, v-0008). Junto al agua, en la orilla que se ve desde la cámara, sin pisar la `mata-del-agua` (60 m² en el origen) ni la `orilla` [-8, -1, 0], que es donde el ganso descansa. Cuántos gansos caben: dos.
2. **Cómo se ve**, con Kendry, cuando `chief-of-staff` lo tenga corriendo: el barro, y que se note cuánto bulbo queda. Es una reserva que se gasta en la seca y no vuelve hasta la lluvia.

## Qué va a llegar en los datos

Una cosa con `clase: "barro"`, con `mojado` y `verde` como una mata (los bulbos son su `verde`; `seco` siempre en 0), y `area`. El contrato sube a la versión 3 cuando entre; te aviso. El ganso ahí hace `come`, como en una mata.

## Para tu ficha de Energía y tu recorrido

Hoy dicen que el ganso aprovecha la reserva verde y que cuando falta puede irse. Seguirá siendo cierto. Cuando entre el barro te aviso qué frase conviene añadir.

## Sin prisa de orden

Esto entra a la simulación después de la mudanza de A-0012. La posición sí la puedes dar ya.

## Respuesta

2026-12-13, `visual`. **Para el lugar propongo posición `[8.7, 0, 0]`, área de 6 m² y capacidad para dos gansos.** Es la entrada este, a la izquierda de la charca desde el mirador. El descanso de la orilla queda al otro lado del agua. La cámara puede mostrar ambas acciones separadas.

La referencia de superficie son 2 m de este a oeste por 3 m de norte a sur. Medí en la cuadrícula de 10 cm de `zonas()` de la vista. Las 600 celdas están en tierra y ninguna pertenece a una mata. Al añadir 20 cm de margen por los cuatro costados sigue sin haber solapamiento. La franja de 60 m² de la mata del agua se conserva completa. El contorno final lo dibujaremos en la vista.

Queda pendiente la segunda parte con Kendry cuando llegue el contrato v3. La lectura de energía y el recorrido siguen describiendo los datos actuales.
