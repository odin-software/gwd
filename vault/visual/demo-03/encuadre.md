# Demo 3: el encuadre

## Propuesta 3: el agua cerca, 12 manchas

Kendry, 2026-12-12, sobre la propuesta 2. Por qué tan pocas matas: "si, tiene sentido" a 12 manchas de unos 95 m²; "1. ok" a voltear el rincón, con el agua cerca; "2. si, definitivamente" a poder seguir a un ente en el taller.

![[encuadre-propuesta-3.png]]

- **El agua**, a 14 m de la cámara, con su anillo verde (`mata-del-agua`, la única `junto_al_agua`). En la seca todos terminan ahí, y es lo que más grande se ve.
- **12 manchas de sorgo de unos 95 m²**, en tres filas que se abren hacia el fondo, a 0 a 27 m del agua. Se tocan: juntas son un solo pastizal, y el plano solo marca cómo se reparte. Las numeradas de 1 a 12 son `mata-01` a `mata-12`.
- **La sombra** (unos eucaliptos), al fondo a la izquierda, y **el resguardo**, el borde del bosque, al fondo a la derecha, lejos de la comida.
- **La cámara**, a 8 m de alto y 14 m al norte del agua, mirando al sur, con unos 65° de ancho.
- Las posiciones están en `demos/demo-03/vista/herramientas/lugar-propuesta.json`, con el formato del contrato. El origen es el centro del agua; `x` va al este e `y` al norte, en metros. Caben 3 en cada mancha y 5 en el agua, en la sombra y en el resguardo.

**Aprobado** por Kendry el 2026-12-12: "si". La lista se le pasó a `master` con el encargo [[v-0007-el-lugar-del-demo-3|v-0007]].


## Propuesta 2: el rincón de unos 40 m

`master`, 2026-12-12: el rincón mide unos 40 m, no 24 ([[d-0046-el-rincon-del-demo-3-mide-40-metros|D-0046]]). Cinco entes necesitan de 1 200 a 1 500 m² de pasto, y una "mata" es una mancha de pasto, no una planta.

![[encuadre-propuesta-2.png]]

- **Seis manchas de sorgo** de unos 185 m², a entre 11 y 41 m del agua, más el anillo verde del agua (unos 60 m²): en total, unos 1 180 m² de pasto.
- **La cámara sube a 8 m**, como el mirador de Fogg Dam, mirando al sur, con unos 65° de ancho. Desde ahí cabe el rincón entero.
- **Cuánto mide un animal en pantalla** (cuenta de Claude, en una pantalla de 900 px de alto): un ualabí o un ganso de unos 0,7 m mide unos 45 px en la mancha más cercana, a unos 20 m, y unos 15 px junto al agua, a unos 55 m. Cerca se lee bien; junto al agua es una silueta. El ganso, blanco y negro, se lee mejor que el ualabí, que es pardo sobre pardo.

### Por decidir

1. **El agua lejos o cerca.** Hoy está al fondo, como en r1 y r3. Pero en la seca todos terminan junto al agua, y ahí es donde menos se leen. Recomendación: **voltearlo**, con el agua y su anillo cerca de la cámara y las manchas yéndose hacia el fondo. Así lo que más cuenta (el anillo que se encoge, todos juntándose en él) queda grande, y lo lejos sigue leyéndose como lejos.
2. **Acercarse a un ente.** Recomendación: la vista entera por defecto y, en el taller, poder seguir a uno, como en el terrario. En público, solo la vista entera.

## Propuesta 1 (24 m, reemplazada)

Propuesta de Claude, 2026-12-12, para [[m-0030-como-se-ve-el-demo-3|m-0030]]. Sale de r1 y r3, el borde de Fogg Dam visto desde el muro de la represa ([[visual/demo-03/referencias|referencias]]).

![[encuadre-propuesta-1.png]]

## Qué hay y por qué

- **La cámara**, a unos 2,5 m de alto, mirando al sur, un poco hacia abajo. Desde ahí se ve el rincón entero sin que un animal tape a otro, como en r1 y r3.
  - Mirar al sur es mirar con el sol de lado: en el Top End, el sol del mediodía queda al norte, detrás de la cámara. Al amanecer y al atardecer, cuando come el ganso, la luz entra rasante de lado, y los animales se leen por su silueta y su sombra.
- **El agua, al fondo**, fija, con su anillo de hymenachne verde alrededor. Es poco: no alcanza para todos ([[m-0030-como-se-ve-el-demo-3|lo que el lugar tiene que cumplir]]).
- **Las matas de sorgo** entre el agua y la cámara, a 4, 8 y 12 m del agua. Lo lejos se lee como profundidad: ir lejos cuesta y se ve que cuesta.
- **La sombra** de unos eucaliptos a la izquierda, apartada de la comida.
- **El bosque**, al fondo, como una raya oscura que no cambia en todo el año.
- El rincón mide unos 24 × 18 m. Un ualabí de 0,7 m o un ganso de 0,8 m se ven bien hasta el agua, a unos 18 m.

## Por decidir

1. **Hacia dónde mira la cámara.** Recomendación: al sur, con la luz de lado. La otra opción es mirar al este, hacia el amanecer, como r12: más dorado, pero los animales quedarían a contraluz, oscuros, justo a la hora del ganso.
2. **El agua al fondo y la comida delante.** Recomendación: así, porque la distancia al agua se ve como profundidad. La otra opción es el agua a un lado, que deja ver mejor el anillo, pero aplana las distancias.
