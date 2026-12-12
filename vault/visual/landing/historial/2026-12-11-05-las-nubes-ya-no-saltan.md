# Las nubes de la portada ya no saltan

2026-12-11 · encargo [[a-0013-las-nubes-de-la-portada-saltan|a-0013]] de `arquitecto`

**Qué se veía mal.** Kendry: "en mobile, las nubes están como dando saltos, y en web también, y está bien raro".

**Por qué.** El cielo corría la nube con viento × hora absoluta (`uWind * uTime`, con `uTime` de hasta 200000 s). Desde que la portada mira al mundo vivo, el viento cambia un poco en cada cuadro: la ráfaga, y además el paso de un dato al siguiente. Cada cambio se multiplicaba por la hora, y la nube entera se desplazaba de golpe, a ratos hacia atrás.

**Qué se cambió.** Ahora se acumula lo que ha soplado (`uDrift`), como en los demos. Si el viento cambia, cambia la velocidad, no la posición. Cómo se ven las nubes no cambió.

**Medido.** 150 s con `gwd -local`, en computadora y en celular. Ningún paso hacia atrás, y el paso más grande queda en 3,3 veces la mediana; antes llegaba a 130.
