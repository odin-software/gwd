# La ropa del tendedero es tela de verdad

2026-12-11 · Kendry: "hay unos artefactos raros con la ropa que está colgada, mientras se está moviendo se ven así, medio rara", y luego: "los ganchos como que no están bien con la sábana… podríamos hacerlo como cloth y que de verdad se enganchen en los ganchos si no es demasiado costoso".

**Qué se veía mal, y por qué.**
- **Manchas dentadas sobre la tela que cambiaban en cada cuadro.** La tela recibía sombras de sí misma, y el mapa de sombras es grueso para algo tan fino.
- **Un doblez duro bajo los ganchos.** Toda la tela ondeaba menos la fila de arriba.
- **Los ganchos no agarraban la tela.** La cuerda se cuelga en curva, pero el borde de arriba de la tela era recto: los ganchos quedaban por encima de la tela, y la cuerda le pasaba por delante.

**Qué se cambió.**
- Cada pieza es una malla de puntos con resortes (Verlet, con un punto cada 7,5 cm): unos 800 puntos en las cuatro piezas, menos de un milisegundo por cuadro.
- Los ganchos están clavados en la cuerda y la tela cuelga de ellos. Entre gancho y gancho la tela cede.
- El viento del mundo vivo la empuja según le pegue de frente, con ráfagas y un temblor que la recorre. Sin viento cuelga quieta.
- La tela echa sombra pero ya no la recibe.

![[ropa-tela-de-verdad.jpg]]
*Arriba, antes (dos cuadros, 10:00). En medio, después, a la misma hora con 3 km/h de viento. Abajo, el 2 de diciembre a las 15:00, con 25 km/h, en dos cuadros.*

**Estado:** aprobada por Kendry el 2026-12-11.
