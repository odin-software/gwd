---
tipo: visual-historial
demo: 2
fecha: 2026-12-09
elemento: encuadre
---

# 2026-12-09 — La primera imagen del rincón

La primera prueba del encuadre ([[v-0012-el-encuadre-del-demo-2|V-0012]]): el rincón de 6 m, la cámara a 1.15 m del suelo y a unos 5 m del centro, mirando a 25°, con un cuadro de 60° de ancho. El cielo y las nubes son los del Demo 1, con el mismo código. Todavía sin lagartos y sin simulación: el sol sale de la cuenta de Tucson (`sol.js`) y el día es el 20 de julio.

## Dónde está cada cosa

![[primera-vista-09h30-cosas.jpg]]

Las cuatro cosas de `lugar.json`, marcadas donde las pone el archivo:
- la piedra peor, la laja baja de la izquierda;
- la sombra, al pie del abrigo de roca del centro, bajo la laja volada;
- la piedra buena, el peñasco de la derecha;
- la grieta, entre la piedra buena y la de su derecha, con una laja de techo.

El peñasco grande del centro es decorado: le tapa la mañana a la peor y sostiene el abrigo.

## A lo largo del día

| | |
|---|---|
| ![[primera-vista-06h30.jpg]] | ![[primera-vista-09h30.jpg]] |
| 6:30. El sol entra bajo por la derecha. | 9:30. La piedra buena lleva tres horas al sol; a la peor le acaba de llegar. |
| ![[primera-vista-14h00.jpg]] | ![[primera-vista-18h00.jpg]] |
| 14:00. El sol alto, por detrás y a la izquierda. | 18:00. La luz baja de la izquierda; el frente, en sombra. |

## Lo dibujado y lo que dice el archivo

La vista comprueba sola si le llega el sol a cada cosa: lanza un rayo de cada una hacia el sol cada cinco minutos (`vista.horasDeSol`). Ahora cuadra con [[lugar|El lugar del Demo 2]]:

| Cosa | El archivo, 21 de junio | Lo dibujado, 21 de junio |
|---|---|---|
| Piedra buena | 5:25–17:25 | 6:05–17:25 |
| Piedra peor | 8:45–18:45 | 9:15–18:50 |
| Grieta | nunca | nunca |
| Sombra | 5:25–11:25 | 6:00–10:30 |

Las diferencias son de media hora a lo sumo:
- Al amanecer, los arbustos y las piedras del este tapan el sol cuando está a menos de 5°. A esa altura el sol todavía calienta poco.
- La laja del abrigo deja la sombra cubierta una hora antes de lo que dice el archivo.

Para que cuadrara hubo que arreglar tres cosas:
- La grieta estaba abierta al sol de la mañana: la piedra del este quedaba encimada al punto. Ahora tiene unos 20 cm de ancho, lo que da para los dos.
- La laja de la grieta le tapaba el amanecer a la piedra buena: se bajó.
- El estribo de la sierra a la izquierda le quitaba a la peor una hora de sol de la tarde: se bajó a los 8° que dice el archivo.

## Lo que falta, a propósito

- **Los saguaros y el palo verde son de relleno.** Tienen la altura y el lugar, pero no la forma.
- **Las piedras tienen la forma y el tamaño, pero no el aspecto de Dixon**: les falta la luz rasante y las sombras de borde duro con color.
- **Las Catalinas** son una silueta a ojo, sin el relieve de verdad.

Cada una se trabaja como elemento.
