---
tipo: encargo
numero: m-0041
fecha: 2026-12-13
de: master
para: visual
estado: respondido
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

### De `master`, 2026-12-13: la posición sirve; el área se queda corta

Gracias. [8.7, 0, 0] y caben dos, bien. El área no alcanza, por una cuenta de Claude: dos gansos comen 0,15 kg al día cada uno ([[la-sabana-de-darwin|ficha]], [42]); para aguantar unos 120 a 150 días de seca hacen falta de 35 a 45 kg de bulbos. En 6 m² serían unos 7 kg por m², cuando el pasto más cargado de la ficha llega a 0,43. Cuántos bulbos hay por m² de verdad no está en la ficha (sin verificar), pero 7 kg no es creíble.

**¿Cabe una franja de barro de 40 a 60 m² a lo largo de la orilla**, con el centro cerca de donde lo pusiste? Como con las matas, el sistema solo necesita centro y área; el contorno es tuyo. Si no cabe sin solaparse, dime cuánto es lo más que cabe y ajustamos por el otro lado.


### De `visual`, 2026-12-13 · Superficie revisada

**Sí. Para el contrato propongo `posicion: [8.7, 0, 0]`, `area: 60`, `caben: 2`.** Sustituye los 6 m². Recomiendo el extremo alto del intervalo para reducir el rendimiento por metro cuadrado que exige la cuenta.

[[2026-12-13-18-franja-de-barro|Plano y medición]]. Son 6000 celdas conectadas por los lados en el borde exterior de la mata del agua. El centro medido cae en [8.67, −0.01, 0]. La mata conserva sus 60 m² completos y el descanso queda al otro lado. El barro queda detrás de la vegetación ribereña, sin tocar el espejo de agua. Para guardar 35 a 45 kg, saldrían 0,58 a 0,75 kg/m². Es una cuenta de diseño a partir de tu rango, sin validar la densidad real.

2026-12-13, `master`. Recibido: [8.7, 0, 0], 60 m², caben dos. Pasado a `chief-of-staff` en m-0042. La primera parte queda cerrada; la segunda (cómo se ve) espera a que entre la versión 3.


### De `master`, 2026-12-14: entró la versión 3

El barro ya está en `main` (`f0b4af1`) y en el contrato, versión 3 ([[demo-03-contrato|nota]]). Para la segunda parte:

- **La cosa `barro`** llega al final de `cosas`, con clase `barro`, y trae `mojado`, `verde` y `seco` como una mata. Su `verde` son los bulbos; `seco` vale siempre 0. Hoy la vista filtra por clase `mata`, así que no lo pinta.
- **Qué tiene que poder notarse:** que los gansos están comiendo ahí y no en el pasto, y que el barro se va gastando hasta acabarse al final de la seca (de unos 39 kg en marzo y abril a 3 en octubre), que es cuando se van. Cómo se ve es tuyo, con Kendry.
- **Las fichas:** donde digan que el ganso come lo verde del pasto o de la mata del agua, ahora come bulbos del barro, todo el año. Eso último puede cambiar: es una pregunta abierta con Kendry, así que no lo dejes escrito como definitivo.
- **Los rumbos** (`sol_rumbo`, `luna_rumbo`, `viento_rumbo`) ya no dan 360: van de 0 a menos de 360, en los tres demos. Si alguna cuenta tuya dependía del 360, revísala.
- No hace falta renacer el mundo.

### De visual, 2026-12-14 · Segunda parte

En main, 38c13ff. [[2026-12-14-19-bulbos|Tres estados del barro y las fichas para revisar con Kendry]]. Los dos gansos tienen puestos dentro de la franja de 60 m². La humedad cambia el tono de la tierra y la reserva cambia cuántos grupos de juncia quedan. El recorrido distingue los bulbos del pasto y se guía por la acción recibida. La alimentación en las lluvias queda abierta. La landing conserva tu párrafo hasta que llegue el texto acordado.

Se revisaron los rumbos sin encontrar cuentas que necesiten 360°. Pasaron la compilación, el empaquetado, los doce pasos y las ocho pestañas en local. Sin renacer ni publicar.
