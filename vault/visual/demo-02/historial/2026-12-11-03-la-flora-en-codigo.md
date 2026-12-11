# La flora, hecha en código

Kendry: "por favor tira agentes para que vayan viendo la flora también aparte". Luego, con el prototipo a la vista: "integremos toda la flora, lo que los saguaros me interesaría que tengan espinas, o que al menos se noten bien, para que no se vean tan plano".

**Antes:** saguaros de tubos lisos, todos iguales y en muro; un palo verde de palito con bolas de copa; matas como bultos. Ver `monton-4-07h00-19h00.jpg` en el historial de las piedras.

**Qué se hizo**
- Las referencias: [[referencias-flora|Referencias de la flora]] (un agente; fotos de Commons y el inventario del Parque Saguaro). El dato que manda: en una ladera de roca el saguaro cubre menos del 1 % del suelo.
- El prototipo (otro agente), en `vista/pruebas/flora/`, y ahora `vista/flora.js`, que usa la escena:
  - **Saguaro** con 18–23 costillas, brazos que salen, se doblan y suben, base corchosa, piel con areolas en la textura. Cuatro niveles de detalle.
  - **Palo verde** de ramas verdes y copa de ramitas, no de bolas.
  - **Gobernadora** de varas grises con hojitas en las puntas.
- **Espinas de verdad** (esta sesión): en cada cresta, una areola cada 4,5 cm con un racimo de cinco agujas pálidas. Son un poco más gruesas que las reales: a 12 m una espina real es más fina que un pixel, y lo que se ve es el halo claro que hacen todas juntas en el borde. Los saguaros medianos (25–35 m) llevan espinas más ralas y gruesas, por la misma razón.
- **Ralos:** un saguaro grande a 12 m, tres medianos, uno joven bajo el palo verde, y pocos en la ladera.
- **El sol del archivo no cuenta las plantas:** `lugar.py` solo sabe de piedras, así que los rayos que miden las horas de sol pasan a través de la flora. La sombra de las plantas sí se dibuja.
- **Peso:** las matas lejanas tenían 560 triángulos cada una (1,4 millones en total); ahora tienen 60. La escena pasó de 1,78 millones a 530 mil triángulos; 60 cuadros por segundo en la captura.

**Después**

| 8:00 | 17:30 |
|---|---|
| ![[flora-en-la-escena-08h00.jpg]] | ![[flora-en-la-escena-17h30.jpg]] |

Las espinas: de cerca, en el saguaro grande y en los medianos (8:00 y 17:30).

![[espinas-de-cerca.jpg]]

![[espinas-saguaro-grande.jpg]]

![[espinas-saguaros-medianos.jpg]]

**El sol** (15 abr / 21 jun / 15 sep): buena 6:05–17:40 / 5:25–17:50 / 6:15–17:30, igual que el archivo; grieta nunca; sombra 6:05–11:55 / 5:40–11:45 / 6:20–11:50 (el archivo cierra antes: 10:15 / 11:25 / 9:40); peor 8:40–18:20 / 9:05–18:50 / 8:15–18:00 (empieza antes que el archivo).

**Falta:** la capa baja que piden las referencias (brittlebush gris y cholla), el palo verde algo granulado, el ocotillo todavía viejo, y el saguaro grande se corta arriba del cuadro.
