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

## El plano medio (Kendry: "sí ... y vamos")

**Causa principal:** pasados los 10 m del rincón, el terreno bajaba 9 % al norte, justo hacia donde mira la cámara de V-0016. Detrás de la loma se escondía todo lo que hay entre 20 y 180 m. Una bajada de verdad tiene 2 a 6 % y cae hacia el valle, lejos de la sierra; el estribo está al oeste, así que el valle queda al este.

**Arreglos:**
- **Pendiente:** se quitó la caída al norte y quedó la del este. En la columna derecha del cuadro, el salto de distancia de una fila de pixel a la siguiente bajó de 9→177 m a 9→71 m.
- **Lo lejano** se viste con el mismo material del suelo de detalle: la textura de lejos se promedia en el color de la tierra. Así la costura de color casi desaparece y el suelo no se ve liso.
- **Ondas del valle:** de 2.2 y 1.3 m a la mitad. Se leían como dunas.
- **Plano medio:** 900 gobernadoras de 25 a 220 m, chicas y de un oliva gris. Antes había 400 hasta 140 m, de un verde vivo. Primero se probaron 1500 y quedaba un matorral frondoso, no una bajada.
- **Medido:** 60 cuadros por segundo; las horas de sol dibujadas, iguales que antes.

![[plano-medio-antes-despues.jpg]]
![[plano-medio-2x.jpg]]

**Queda:** a 2x todavía se nota, a unos 40 m, el borde del suelo de detalle, aunque mucho menos.

## De noche, las matas brillaban

Kendry: "de noche lo verde de las matas se ve como si tuviera su propia luz".

![[kendry-las-matas-brillan-de-noche.png]]

**Causa:** el follaje tiene una luz propia fija (`emissive`), para que a contraluz no se ennegrezca. De noche no se apagaba. Las espinas tenían lo mismo.

**Arreglo:** esa luz va ahora con la del cielo (`floraConLaLuz`). Captura de las 22:00 aclarada para revisar: las matas quedan tan oscuras como el suelo.

![[de-noche-sin-brillo.jpg]]

## El viento mece las plantas

Kendry: "el viento también debería mover las plantas que no son los cactus, bien bien ligeramente".

Va en `viento-plantas.js`, como las copas del Demo 1: en el vértice, lo alto se va un poco hacia donde sopla y va y viene, con tope de 8 cm. Mece el follaje y las ramas (palo verde, gobernadoras, matorral), el ocotillo y el pasto; no los saguaros. El vaivén corre en segundos de verdad. Con 25 km/h, la punta de una gobernadora se mueve ±1 cm. Comparando dos cuadros a 0,8 s, solo cambian las plantas.

## La sombra vuelve a tener techo (Kendry: "arréglalo sin un cambio muy grande")

Sin la laja, a la sombra le daba el sol hasta las 15:30 y la simulación la tiene a la sombra desde las 10. Era el único lugar donde la imagen contradecía a la simulación.

**Qué se hizo:**
- Una laja más chica que la de antes (la que flotaba) y **apoyada de verdad**. Se acomoda sola: se prueban inclinaciones y, en cada una, se baja hasta tocar la primera piedra. Queda la que deja menos hueco con la segunda: 6 mm, medido con una rejilla bajo la laja.
- Una piedra baja en la esquina sureste la sostiene. Después de las 10 el sol está alto y al sureste, así que el techo tiene que salir hacia allá. Al norte la sostiene el apoyo de antes.
- El peñasco del oeste se giró sobre su eje, sin cambiar su forma. Su lado alto queda al suroeste y tapa el sol de las 15:00, que pasaba bajo el borde oeste de la laja. Se probaron doce giros.

**Medido** (sol en la sombra, 15 abr / 21 jun / 15 sep):

| | |
|---|---|
| Antes | 6:05–15:40 / 5:25–15:10 / 6:15–15:50 |
| Ahora | 6:05–10:10 / 5:25–9:25 / 6:15–10:30 |
| La simulación | 6:05–10:15 / 5:25–11:25 / 6:15–9:40 |

En junio la sombra empieza dos horas antes que en la simulación, y en septiembre 50 minutos después. Lo de mediodía y la tarde ya coincide. Las demás cosas no cambiaron.

![[el-techo-apoyado-13h.jpg]]
