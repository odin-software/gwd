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
