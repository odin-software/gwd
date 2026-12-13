# La luna de verdad

2026-12-12 · `chief-of-staff` contestó [[m-0029-la-luna-y-el-cielo-de-noche|m-0029]]: la luna sale en los datos de los dos demos (`luna_altura`, `luna_rumbo`, `luna_iluminada`, contrato v4), con un error menor de 0,02° contra JPL Horizons. El cuánto sale de [[el-cielo-de-noche-en-santo-domingo|El cielo de noche en Santo Domingo]].

**Qué se cambió.**
- **El disco**, en su sitio, con un radio de unos 0,27°, como el real: a simple vista es chico. La parte iluminada se calcula de la dirección del sol, así que la fase y el lado salen solos. En diciembre, la creciente de la tarde sale acostada, como se ve en el trópico. Cerca del horizonte se pone amarillenta. Tiene un halo que crece con la fase, una luz cenicienta muy tenue en la parte oscura, y las nubes la tapan.
- **Su luz, con sombras.** De noche, la luz del sol se vuelve luna: viene de donde está la luna y es apenas fría. Cuánto alumbra sale de la nota: la media luna da como la décima parte de la llena (de 0,02 a 0,2 lux), y baja se apaga. Llena y alta, le gana a la luz de la ciudad, y en la azotea se ven las sombras del pretil. Las nubes la apagan.
- **Su camino en el mar**, más ancho que el del sol y quebrado por las olas.
- Si los datos no traen la luna (los viejos), queda la luz fija de antes.

Para probarla se buscaron, en los datos del Demo 1, las noches con la luna dentro del cuadro (al suroeste, de 6° a 35° de altura). La llena de diciembre pasa por el oesnoroeste y no entra en el cuadro; las llenas de marzo a junio, sí.

![[la-luna-de-verdad.jpg]]
*Izquierda: luna llena, 20 de mayo de 2027 a las 4:00. Derecha: creciente del 29 %, 14 de diciembre de 2026 a las 21:12.*

**Estado:** aprobado y publicado (Kendry, 2026-12-12: "Si, manda eso a prod y seguimos").
