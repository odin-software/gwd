# El fondo desde la cámara nueva, y las nubes clavadas

Kendry: "lanza un agente también a revisar el background desde el nuevo ángulo. Y a ver qué pasa con las nubes a veces, o es que no hay mucho viento?"

Lo revisó un agente, que midió con rayos y con 10 días de datos de la simulación.

## Las nubes: sí era poco viento, y eso era un defecto
- Las nubes van con el viento del suelo. En los datos, de 9:00 a 18:00 el viento está en 0 exacto el 10 % de los minutos, con tramos de 41 a 62 minutos. Ahí las nubes se quedaban clavadas mientras se deshacían en su sitio.
- En el mundo real, la calma del suelo no para las nubes de arriba (sin verificar: falta el viento a 700 hPa de Tucson).
- **Arreglo** (main.js, sin tocar el motor): a las nubes se les pasa un "viento de arriba", que es el del suelo suavizado con una hora de simulación y nunca por debajo de 6 km/h.
  - El agente propuso un piso de 12 km/h. Visual lo bajó a 6, porque el viento mediano de día es 10.8 y con 12 casi todo el día quedaba en el piso.
  - Lo correcto sería un número de la configuración del motor (D-0030); eso es de master y arquitecto.
- Con el día acelerado (4 min) las nubes van muy rápido. Es lo coherente con un time-lapse.

## El fondo (arreglado)
- **Las matas lejanas salían casi negras:** el color de cada mata se multiplicaba por el del material, que ya era verde, así que el verde salía al cuadrado. Ahora el material va en blanco.

![[matas-lejanas-antes-despues.jpg]]

- **Saguaros y matas lejanos flotaban o se hundían hasta 1.5 m:** se apoyaban en la cuenta exacta del terreno, pero la malla lejana (un vértice cada 30 m) se aparta hasta un metro. Ahora se apoyan en la malla.

## El fondo (por trabajar con Kendry)
1. **Una costura cruza todo el cuadro:** el suelo detallado termina en una línea casi recta y detrás sigue arena pálida. Medido: de una fila de pixel a la siguiente, el suelo salta de 18 m a 184 m. Detrás de la loma del rincón, el terreno baja y esconde toda la franja de 20 a 180 m. No hay plano medio.
2. **Lo lejano parece un mar de dunas:** liso, pálido, sin textura, con el color por vértice.
3. **Bajo las sierras se ve un horizonte recto:** es el borde del plano de 9 km, que la bruma apenas tapa.
4. **Lo lejano está ralo y parejo:** sin bruma de suelo y sin sombras largas al atardecer.

![[la-costura-de-18-m.jpg]]

Recomendación de visual: lo siguiente con Kendry es el plano medio (1), y después la textura de lo lejano (2).
