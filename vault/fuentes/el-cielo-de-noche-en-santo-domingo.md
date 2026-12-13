---
tipo: fuente
encargo: m-0029
fecha: 2026-12-12
trajo: chief-of-staff, con un agente hijo (Claude Opus)
---

# El cielo de noche en Santo Domingo

Respuesta a la parte 2 del encargo [[m-0029-la-luna-y-el-cielo-de-noche|m-0029]], que sale del [[v-0006-el-cielo-de-noche-de-verdad|v-0006]] de `visual`: qué se ve de verdad, de noche, desde una azotea de Santo Domingo. Se lee de corrido: primero el relato de las cinco respuestas, después las tablas. Cada afirmación lleva entre corchetes el número de su fuente, como [3]; la lista está al final. Lo que calculó Claude lo dice, y el cálculo está en [[construccion/investigacion/m-0029/como-se-calculo|el detalle de trabajo]]. Lo que no se pudo comprobar va aparte, en "Sin verificar".

## En corto

- **El cielo:** Santo Domingo cae en la zona más brillante del atlas de contaminación lumínica, la 7b: más de 47 veces la luz natural del cielo, más brillante que 17,8 magnitudes por segundo de arco cuadrado en el cenit [2][3]. En la escala de Bortle es un cielo de ciudad, clase 8 o 9 [4]. Nunca es negro: gris claro, con tinte naranja donde quedan lámparas de sodio, y naranja rojizo cuando hay nubes, que lo multiplican por 3 a 10 [5][6].
- **Las estrellas:** se ven hasta la magnitud 3,5 o 4 en lo alto, y menos cerca del horizonte. Son unas **100 estrellas** a la vez, contra unas 2 500 en un cielo oscuro (cálculo de Claude con el catálogo de estrellas brillantes [9][10]).
- **Los planetas:** Venus, Júpiter, Marte y Saturno se ven siempre que estén arriba, y Venus y Júpiter brillan más que cualquier estrella [11]. Mercurio, solo bajo en el crepúsculo. **Vale la pena ponerlos:** en una ciudad son una parte grande de los puntos que se ven, y su posición se calcula de la fecha sin datos de fuera [12].
- **Los satélites:** en la ciudad se notan de **0 a 3 por hora**, y solo en las dos horas después de oscurecer y las dos antes del alba. A medianoche, ninguno. La Estación Espacial pasa unas semanas sí y otras no, de 2 a 6 minutos cada vez. Los Starlink ya en su órbita no se ven desde la ciudad; los recién lanzados, sí, en fila (cálculo de Claude con los datos de CelesTrak del 12 de diciembre de 2026 [19][21][17]).
- **Los satélites reales** piden bajar datos cada pocos días: un juego de datos sirve unos días y a la semana ya se equivoca en decenas de kilómetros [22]. No existen para fechas futuras, y los del pasado piden una cuenta en Space-Track [23]. Para un mundo que puede dar cualquier fecha, no sirven. Recomendación: **verosímiles**, como ya dijeron `visual` y `master`.
- **La luna:** llena y alta alumbra el suelo con unos 0,25 lux [24][25]. En la azotea, el resplandor de la ciudad pone de 0,03 a 0,08 lux en noche clara (cálculo de Claude). La luna llena alta gana por 2 a 6 veces; la media luna empata o pierde; con nubes gana la ciudad. **En un sitio oscuro como Fogg Dam** (Demo 3), sin luna hay menos de 0,001 lux y la luna manda: la media luna ya multiplica la luz por 20, la llena por 200.

---

## 1. Cuánto brilla el cielo, y de qué color

### La medida

El brillo del cielo se mide en **magnitudes por segundo de arco cuadrado** (mag/arcsec²): cuánta luz llega de un pedacito de cielo. Como las magnitudes de las estrellas, va al revés: más alto es más oscuro. Un cielo natural sin luna mide unos 22,0 [1][3]. Cada 2,5 de menos es 10 veces más luz.

El estudio de referencia es el **atlas mundial del brillo artificial del cielo** de Falchi y otros (2016) [1]. Lo calcularon con las luces que ve un satélite de noche y un modelo de cómo la atmósfera devuelve esa luz hacia abajo, y lo calibraron con unas 20 000 mediciones en el suelo [1]. Concluyeron que más del 80 % de la gente del mundo vive bajo un cielo contaminado de luz, y que un tercio de la humanidad ya no ve la Vía Láctea [1].

David Lorenz, de la Universidad de Wisconsin, rehace ese atlas cada año con el mismo método y datos de satélite nuevos. La versión más reciente usa los datos de 2025 [2]. Sus mapas dan el brillo en el cenit, en zonas de color: cada zona es 3 veces más luz que la anterior [3].

### Santo Domingo, en el atlas de 2025

Claude leyó el mapa de Lorenz [2] en cinco puntos de la ciudad (la Zona Colonial, Gazcue, Piantini, Arroyo Hondo y Santo Domingo Este). Los cinco caen en la **zona 7b**, la última de la escala: más de 46,8 veces la luz natural, y más brillante que **17,80 mag/arcsec²** [3]. La escala no tiene una zona más clara, así que el atlas solo dice "por lo menos esto". El aeropuerto de Las Américas cae en la 6b (de 18,95 a 18,38), y la Cordillera Central en la 3b, casi natural. Para comparar: el centro de Tucson es 7a, y Gates Pass, en los Tucson Mountains del Demo 2, es 4b.

No se encontró ninguna medición hecha en Santo Domingo con un medidor de cielo (un *Sky Quality Meter*). Lo más cercano es Puerto Rico: estudiantes de la Universidad de Puerto Rico en Cayey, un pueblo de montaña, midieron 18 mag/arcsec² de promedio [8]. Santo Domingo, mucho más grande, debe estar por debajo. Para los cálculos de esta nota Claude toma **17,3** como valor de trabajo, y 16,5 como el peor caso. Está en "Sin verificar".

**En la escala de Bortle,** que mide a ojo el cielo entero y no solo el cenit, esto es clase 8 ("cielo de ciudad", menos de 18,0) o 9 ("cielo de centro de ciudad") [4]. Lorenz advierte que el atlas y la escala de Bortle no son lo mismo. Bortle cuenta también las cúpulas de luz sobre el horizonte, y en sus datos un mismo color del atlas cae en clases distintas [3].

**Va a peor.** Con 51 000 observaciones a ojo de voluntarios entre 2011 y 2022, Kyba y otros encontraron que el cielo se aclara entre 7 y 10 % al año. Los satélites no lo notan del todo, porque no ven bien la luz azul de los LED [7].

### El color

El color del resplandor sale del de las lámparas de la ciudad.

- **Las lámparas viejas de sodio** dan luz naranja. **Los LED blancos** tienen más azul, y el azul se esparce más en el aire [6][14].
- Santo Domingo está cambiando sus lámparas. El gobierno lanzó un programa para instalar 254 000 luminarias LED en el país, y Edesur puso más de 18 000 LED nuevos solo en 2023 [13]. Hoy hay de las dos.
- En la escala de Bortle, un cielo de ciudad es "gris claro o naranja" [4].
- **Las nubes lo cambian todo.** En Berlín, una noche nublada tiene el cielo 10 veces más brillante que una clara dentro de la ciudad, y 2,8 veces a 32 km del centro. Una noche nublada en la ciudad brilla 4 veces más que una noche de luna llena en el campo [5]. Las nubes aumentan más el rojo (17,6 veces) que el azul (7 veces), así que el cielo nublado de ciudad se ve **naranja rojizo** [6].

Para `visual`: de noche clara, un gris apagado con tinte cálido, más claro hacia el horizonte; de noche nublada, un techo naranja rojizo más brillante que el cielo despejado. Nunca negro.

## 2. Hasta qué magnitud se ven las estrellas, y cuántas

Hay una fórmula que pasa del brillo del cielo a la **magnitud límite**, la estrella más débil que se ve a simple vista. La convirtieron Birriel y otros (2014) de las ecuaciones de Schaefer (1990) [9]:

> magnitud límite = 7,93 − 5 · log₁₀(10^(4,316 − B/5) + 1), con B en mag/arcsec²

La fórmula supone los dos ojos, la pupila natural y nada de aire en medio [9]. Da:

| Cielo | B | Magnitud límite |
|---|---|---|
| Natural, sin luna | 22,0 | 6,6 |
| Fogg Dam (Demo 3) | 21,85 | 6,6 |
| Centro de Darwin | 19,2 | 4,9 |
| Santo Domingo, borde de la zona 7b | 17,8 | 3,8 |
| Santo Domingo, valor de trabajo | 17,3 | 3,4 |
| Santo Domingo, peor caso | 16,5 | 2,7 |

Eso vale en el cenit. Más abajo el cielo brilla más y el aire se come más luz, así que cerca del horizonte se ven todavía menos.

**Cuántas estrellas son.** Claude contó en el Bright Star Catalogue, el catálogo de las 9 110 estrellas más brillantes [10], cuántas hay sobre el horizonte de Santo Domingo, en promedio a lo largo de la noche:

| Hasta la magnitud | En todo el cielo | Sobre el horizonte | A más de 20° de altura |
|---|---|---|---|
| 2 | 50 | 23 | 13 |
| 3 | 174 | 84 | 53 |
| 3,5 | 287 | 139 | 87 |
| 4 | 518 | 248 | 156 |
| 5 | 1 630 | 801 | 514 |
| 6 | 5 080 | 2 504 | 1 610 |
| 6,5 | 8 404 | 4 156 | 2 679 |

Desde la azotea, con magnitud límite de 3,4 a 3,8 en lo alto y peor abajo, se ven **unas 100 estrellas**, de 60 a 150 según la noche. Son las constelaciones grandes: Orión, el Escorpión, la Osa Mayor. No se ve la Vía Láctea. En Fogg Dam, sin luna, se ven unas 2 500.

Para `visual`, que ya decidió pintar "un catálogo chico de las más brillantes": para Santo Domingo, las de magnitud 4 o más brillantes alcanzan (518 en todo el cielo). Para un sitio oscuro hace falta el catálogo entero.

## 3. Los planetas

Cinco planetas se ven a simple vista. Su brillo, según las fórmulas del Astronomical Almanac (Mallama y Hilton 2018), calculado día por día durante 50 años [11]:

| Planeta | Más brillante | Más débil | Promedio |
|---|---|---|---|
| Venus | −4,92 | −2,98 | −4,14 |
| Júpiter | −2,94 | −1,66 | −2,20 |
| Marte | −2,94 | +1,86 | +0,71 |
| Mercurio | −2,48 | +7,25 | +0,23 |
| Saturno | −0,55 | +1,17 | +0,46 |

La estrella más brillante, Sirio, es −1,46 (sin verificar). Venus y Júpiter brillan siempre más que ella. Con una magnitud límite de 3,5, **Venus, Júpiter, Marte y Saturno se ven siempre desde Santo Domingo** cuando están sobre el horizonte y lejos del sol. Mercurio nunca se aleja mucho del sol: se ve solo bajo, en el crepúsculo, y es fácil perderlo en el resplandor.

**Recomendación: ponerlos.** Hay tres razones:

1. **En la ciudad pesan mucho.** De unos 100 puntos que se ven, dos o tres planetas son de los más brillantes. A Venus le dicen el lucero, y cualquiera lo ha visto.
2. **Salen solo de la fecha.** El JPL publica fórmulas cortas (los elementos de Standish) que dan la posición de cada planeta de 1800 a 2050 con un error de segundos o minutos de arco. Otra versión vale del año 3000 antes de Cristo al 3000 después [12]. Es lo mismo que pide la luna: fecha, hora y lugar, sin red y sin guardar nada.
3. **Su brillo cambia de verdad.** Marte pasa de −2,9 a +1,9: cuando está cerca brilla como Júpiter, y lejos es una estrella más [11].

Dónde va el cálculo no lo decide esta nota. Si lo hace la vista, como las estrellas, no toca el contrato.

## 4. Los satélites

### Por qué solo a ciertas horas

Un satélite no tiene luz propia: brilla porque le da el sol. Se ve cuando abajo ya es de noche y arriba todavía le da el sol. Eso pasa al rato de ponerse el sol y antes de que salga. A medianoche, la sombra de la Tierra tapa los satélites bajos [20].

### Cuántos, contados

Claude bajó de CelesTrak las órbitas de todos los satélites activos del 12 de diciembre de 2026: 14 994 en órbita baja [19]. Con el programa de propagación estándar (SGP4) calculó, cada 30 segundos de esa noche, cuáles estaban sobre Santo Domingo, iluminados por el sol, con el sol más de 6° bajo el horizonte. Se ponen la puesta y la salida del sol para la fecha de la cuenta: a las 18:00 y a las 7:05.

**Todos los satélites, a más de 30° de altura:** 2 696 pasos en la noche, 1 663 de ellos Starlink. Casi todos caen en dos franjas:

| Hora | 18–19 | 19–20 | 20–21 | 21–22 | 22–03 | 03–04 | 04–05 | 05–06 | 06–07 |
|---|---|---|---|---|---|---|---|---|---|
| Pasos que empiezan | 537 | 764 | 97 | 3 | 0 | 3 | 74 | 611 | 607 |

A las 19:00 hay 51 iluminados sobre 30° al mismo tiempo; a las 20:00, 17; de las 22:00 a las 2:00, ninguno.

**Pero casi ninguno se ve desde la ciudad.** Un Starlink en su órbita, con la protección que le pone SpaceX para que refleje menos, brilla de magnitud 6 a 7. Mallama y otros toman la magnitud 6 como el límite del ojo en un sitio oscuro [16][17]. Desde Santo Domingo, con límite 3,5, no se ve ninguno.

**Los que sí se ven** son los objetos grandes. CelesTrak tiene una lista de los "100 o así más brillantes": estaciones, cuerpos de cohete, satélites grandes [19]. Con esos 155 objetos, a más de 10°: 105 pasos esa noche, unos 40 entre las 18:20 y las 20:00, unos 50 entre las 4:00 y las 7:00, y apenas 5 entre la medianoche y las 4:00. Cada uno se ve una mediana de **5 minutos** (de 1,5 a 10). No todos llegan a magnitud 3,5: de esos, en la ciudad se nota una fracción (sin verificar).

**La Estación Espacial** brilla entre −0,9 y −3,9, a veces tanto como Venus, y cruza el cielo en 2 a 4 minutos [20]. Se ve por temporadas. En 40 noches contadas desde el 12 de diciembre de 2026, no pasó ninguna noche hasta el 3 de enero de 2027. Del 3 al 7 de enero pasa a las 19:40 y a las 5:35, de 0,5 a 4 minutos. La estación china, Tiangong, pasa del 26 al 28 de diciembre y del 3 al 7 de enero, hasta 6,5 minutos. (Fechas de más de una semana adelante son aproximadas: ver el punto siguiente.)

**Los Starlink recién lanzados sí se ven**, en fila. Mientras suben a su órbita, por debajo de 357 km, brillan de magnitud 2,7 en promedio [16]. SpaceX lanza seguido, así que unos días al mes se ve en el crepúsculo una fila de puntos que cruza junta.

**En verano** las franjas se alargan. Sin datos de junio, Claude usó un sustituto: la misma noche de diciembre a 18,5° de latitud sur, que tiene la noche corta de un verano. Ahí los pasos siguen hasta 3 o 4 horas después de oscurecer y empiezan 3 o 4 horas antes del alba. A medianoche sigue casi vacío.

**Lo que se ve, en resumen:** en una noche común, desde la azotea, de 0 a 3 satélites que se noten por hora, en las dos horas después de oscurecer y las dos antes del alba. A medianoche, ninguno. La Estación Espacial, unas semanas sí y otras no, como el punto más brillante del cielo durante unos minutos. Una fila de Starlink de vez en cuando. En Fogg Dam, sin luz, se ve una parte de los Starlink: decenas por hora en el crepúsculo (cuántos exactamente, sin verificar).

Una curiosidad: Lawler, Boley y Rein (2022) calcularon que los satélites pesan más hacia los 50° de latitud. Ahí, en verano, se ven toda la noche [15]. Santo Domingo, a 18,5°, está lejos de lo peor.

### Qué pediría ponerlos de verdad

- **De dónde salen.** Las Fuerzas Espaciales de Estados Unidos publican las órbitas en Space-Track. CelesTrak las copia minutos después, en un formato llamado TLE o GP [19][21]. CelesTrak revisa si hay datos nuevos cada 2 horas, y pide bajar cada lista una vez por cada actualización [21].
- **Cada cuánto caducan.** Las órbitas bajas cambian por el roce con el aire y por las maniobras. Un estudio de 2026 con los Starlink midió el error: 1 km a las 6 horas, y 38 km a los 7 días [22]. A 38 km un satélite cruza el cielo en otro lugar y a otra hora. Hay que bajar datos por lo menos cada pocos días.
- **Fechas futuras: no existen.** Nadie sabe hoy dónde estará un Starlink en marzo. Además, cada año hay otros satélites.
- **Fechas pasadas: sí, con trabajo.** Space-Track guarda la historia de las órbitas (`gp_history`), pero pide una cuenta y son volúmenes grandes. Un proyecto bajó 150 millones de juegos de datos en unos 1 500 archivos [23].
- **Y cambia por año.** En 2018 no había un solo Starlink; hoy hay 9 278 funcionando y 11 171 en órbita (McDowell, 8 de diciembre de 2026) [18].

**Recomendación, para cuando lo decida Kendry:** verosímiles. Un mundo de GWD da cualquier fecha, y los datos reales solo sirven para unos días alrededor de hoy. Un modelo verosímil necesita pocos números, y todos salen de esta nota:

1. **Cuándo:** solo con el sol de 6° a unos 35° bajo el horizonte, en las franjas de la tabla.
2. **Cuántos:** cuántos pasos por hora se notan, según la magnitud límite del lugar. En la ciudad, de 0 a 3; en un sitio oscuro, decenas.
3. **Cómo cruzan:** de 1 a 10 minutos, con una mediana de 3 a 5.
4. **Lo especial:** de vez en cuando un punto muy brillante (como la Estación Espacial, por temporadas), y de vez en cuando una fila.
5. **Un número del año:** cuántos satélites hay. Si un mundo es de 1990, casi no hay; si es de 2030, más.

Es el escalón más bajo de [[d-0030-numero-curva-o-variante|D-0030]]: números y una curva por hora, sin red.

## 5. Cuánto alumbra la luna, comparada con la ciudad

### La luna

La medida es el **lux**, la luz que cae sobre el suelo. Pleno sol, unos 100 000; una calle con faroles, 10 a 20 (sin verificar).

Krisciunas y Schaefer (1991) dieron un modelo de la luz de la luna que todavía se usa. Lo midieron en Mauna Kea y acierta con un error de 8 a 23 % [24]. Dice tres cosas que importan aquí:

1. **La luz de la luna no es proporcional a la parte iluminada.** La media luna no da la mitad de la llena: da menos de la décima parte. La cara llena refleja mucho más de frente (las sombras de las rocas desaparecen). Y el día de luna llena brilla 35 % más todavía, por el efecto de oposición [24].
2. **La altura pesa dos veces.** Baja, la luz cae de lado sobre el suelo y cruza más aire.
3. **Hay un tope.** La luna llena en el cenit da unos **0,3 lux** como máximo, y solo cerca del ecuador. Kyba, Mohar y Posch (2017) lo calcularon con la superluna de 2016: 0,32 lux. Advierten que eso no es lo común: en latitudes templadas la luna llena da de 0,05 a 0,1 lux [25]. Hay trabajos publicados que dicen 2 lux, y están mal [25].

Con el modelo, Claude calculó la luz de la luna en el suelo, en mililux (milésimas de lux), sin nubes, con aire de costa tropical:

| Parte iluminada | A 5° | A 15° | A 30° | A 45° | A 60° | En el cenit |
|---|---|---|---|---|---|---|
| Llena (1,0) | 2,5 | 34 | 99 | 160 | 208 | 249 |
| 0,9 | 1,0 | 14 | 41 | 66 | 85 | 102 |
| 0,75 | 0,6 | 8 | 22 | 36 | 47 | 56 |
| Media (0,5) | 0,2 | 3,0 | 9,0 | 15 | 19 | 23 |
| 0,25 | 0,1 | 0,9 | 2,6 | 4,2 | 5,5 | 6,5 |
| 0,1 | 0 | 0,2 | 0,7 | 1,1 | 1,4 | 1,7 |

El día de luna llena hay que sumar hasta un 35 % [24]. Comprobación: con el aire de Mauna Kea, la luna llena en el cenit da 0,27 lux, más el 35 % son 0,36. Kyba y otros calcularon 0,32 [25].

Estos tres valores salen de lo que ya está en el contrato (`luna_iluminada` y `luna_altura`). No hace falta un dato nuevo para saber cuánto alumbra la luna.

### La ciudad

La luz que el cielo de la ciudad echa sobre una azotea, Claude la estimó del brillo del cenit, suponiendo el cielo parejo (eso se queda corto, porque el horizonte brilla más):

| Lugar | Cielo (mag/arcsec²) | Luz en el suelo (mililux) |
|---|---|---|
| Natural, sin luna | 22,0 | 0,5 (con las estrellas, unos 0,8) |
| Fogg Dam | 21,85 | 0,6 |
| Centro de Darwin | 19,2 | 7 |
| Santo Domingo, borde de la 7b | 17,8 | 26 |
| Santo Domingo, valor de trabajo | 17,3 | 41 |
| Santo Domingo, peor caso | 16,5 | 85 |

Hay mediciones parecidas: en un suburbio de Berlín, Jechow y Hölker (2019) midieron 7 mililux en noche clara y 22 con nubes [26]. Con nieve y nubes llegaron a 790 mililux, más del doble de la luna llena más brillante posible [26].

### Las dos juntas, en Santo Domingo

- **Noche clara, sin luna:** de 30 a 80 mililux, todo de la ciudad.
- **Luna llena alta (45° o más):** de 160 a 250 mililux. **La luna gana por 2 a 6 veces**, y se notan las sombras de la luna.
- **Media luna alta:** de 15 a 23 mililux. **Empata o pierde** con la ciudad. Sus sombras apenas se notan.
- **Luna creciente o menguante delgada, o cualquier luna baja:** casi nada al lado de la ciudad.
- **Noche nublada:** las nubes multiplican el resplandor por 3 a 10 [5]. Llega a 0,1–0,8 lux, más que la luna llena despejada. Kyba lo midió así en Berlín: la noche nublada de ciudad brilla 4 veces más que la noche de luna llena en el campo [5].

**En el cielo,** la luna llena cambia poco el brillo del cielo de Santo Domingo: lo lleva de 17,3 a 16,9 con la luna a 45°, y a 16,4 con la luna a 75°. La magnitud límite baja de 0,4 a 0,8, y quedan unas 50 a 80 estrellas (cálculo de Claude con el modelo [24]). En un sitio oscuro, la luna llena lleva el cielo de 22 a 18: de 2 500 estrellas a unas 250.

### En un sitio oscuro: Fogg Dam, para el Demo 3

Fogg Dam, el rincón del Demo 3 a 45 km de Darwin, cae en la zona 2a del atlas (de 21,89 a 21,81): casi natural [2][3]. El centro de Darwin es 6a, y se ve como una cúpula de luz al oeste (sin verificar desde Fogg Dam).

Ahí, sin luna y sin nubes, al suelo llega menos de **1 mililux**. Cualquier luna arriba manda:

| Luna | Luz en el suelo | Veces la noche sin luna |
|---|---|---|
| Sin luna | 0,6–0,8 mililux | 1 |
| 0,25, a 45° | 4 mililux | unas 6 |
| Media, a 45° | 15 mililux | unas 20 |
| Llena, a 45° | 160 mililux | unas 200 |
| Llena, en el cenit | 250 mililux | unas 300 |

Un ente que come de noche en Fogg Dam vive en dos mundos: noches con luna, de 15 a 250 mililux, y noches sin ella, 200 veces más oscuras. Las nubes del monzón oscurecen todavía más, porque ahí no hay ciudad que las alumbre desde abajo. Lo de cómo ven los animales con esa luz no es de esta nota.

---

## Lo que Kendry tiene que decidir

1. **Satélites reales o verosímiles.** Lo pide el [[v-0006-el-cielo-de-noche-de-verdad|v-0006]]. Recomendación de `visual`, `master` y esta nota: verosímiles, con los cinco números del punto 4.
2. **Los planetas, sí o no.** Recomendación: sí, Venus, Júpiter, Marte y Saturno, con las fórmulas del JPL.
3. **Si la luz de la ciudad y la de la luna serán datos del mundo,** para que un ente del Demo 3 sepa cuánta luz hay. La luna ya se puede calcular de `luna_iluminada` y `luna_altura`. El resplandor de la ciudad sería un número del mundo: alto en Santo Domingo, casi cero en Fogg Dam. Es de `master`.

---

## Las tablas

### Zonas del atlas de Lorenz 2025, leídas por Claude [2][3]

| Lugar | Zona | Brillo en el cenit (mag/arcsec²) | Veces la luz natural |
|---|---|---|---|
| Santo Domingo (5 puntos) | 7b | menos de 17,80 | más de 46,8 |
| Santiago | 7a | 18,38–17,80 | 27–46,8 |
| Aeropuerto Las Américas | 6b | 18,95–18,38 | 15,6–27 |
| Cordillera Central | 3b | 21,51–21,25 | 0,58–1,0 |
| Tucson, centro | 7a | 18,38–17,80 | 27–46,8 |
| Gates Pass | 4b | 20,91–20,49 | 1,7–3,0 |
| Darwin, centro y aeropuerto | 6a | 19,50–18,95 | 9–15,6 |
| Fogg Dam | 2a | 21,89–21,81 | 0,11–0,19 |

### Escala de Bortle, clases de ciudad [4]

| Clase | Nombre | Magnitud límite | Cielo |
|---|---|---|---|
| 7 | Transición suburbio y ciudad | 4,6–5,0 | Todo gris claro |
| 8 | Cielo de ciudad | 4,1–4,5 | Gris claro o naranja; se puede leer |
| 9 | Centro de ciudad | 4,0 o menos | — |

### Satélites sobre Santo Domingo, noche del 12 al 13 de diciembre de 2026, cálculo de Claude [19]

| | Pasos | Mediana de lo que se ve | Del 10 al 90 % |
|---|---|---|---|
| Todos en órbita baja, a más de 30° | 2 696 | 3 min | 1–6,5 min |
| Solo Starlink, a más de 30° | 1 663 | 2,5 min | 1–3,5 min |
| Los 155 más brillantes, a más de 10° | 105 | 5 min | 1,5–10 min |

| Hora local | 18 | 19 | 20 | 21 | 22–2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|---|---|
| Los más brillantes, a más de 10° | 10 | 29 | 6 | 3 | 3 | 2 | 15 | 17 | 20 |
| Todos, a más de 30° | 537 | 764 | 97 | 3 | 0 | 3 | 74 | 611 | 607 |

---

## Sin verificar

**Del brillo y el color del cielo**

- El valor de trabajo de 17,3 mag/arcsec² para Santo Domingo, y el peor caso de 16,5. El atlas solo dice "más brillante que 17,80". Hace falta una medición con un *Sky Quality Meter* en una azotea, en noche clara y sin luna.
- Qué parte de las lámparas de Santo Domingo es LED hoy, y de qué color (temperatura de color). Con eso se sabría el tinte del cielo.
- Si el cielo de Santo Domingo se oscurece después de la medianoche, cuando se apagan letreros y oficinas, y cuánto. Se midió en Hong Kong [14], no aquí.
- Si los apagones oscurecen el cielo de la ciudad de forma que se note.
- El color del cielo como se ve a ojo: con tan poca luz el ojo ve los colores apagados. Lo dicho en el punto 1 viene de los espectros y de la escala de Bortle, no de una medición de color en Santo Domingo.
- La extinción del aire (0,25 magnitudes por masa de aire) que usó Claude para la costa tropical. Mauna Kea es 0,17 [24]; al nivel del mar y con humedad debe ser mayor.

**De las estrellas y los planetas**

- Que se vean unas 100 estrellas desde la azotea: sale de la fórmula y del catálogo, no de contar a ojo en Santo Domingo.
- El brillo de Sirio (−1,46) y cuánto se aleja Mercurio del sol (menos de unos 28°): dichos de memoria por Claude.
- Que la cúpula de luz de Darwin se vea desde Fogg Dam.

**De los satélites**

- Cuántos de los 155 objetos más brillantes llegan a magnitud 3,5 o menos; de ahí sale el "de 0 a 3 por hora". Se necesitan las magnitudes estándar de McCants, que no se pudieron bajar.
- El brillo de la estación china Tiangong.
- El brillo de los Starlink V2 Mini ya en órbita (magnitud 7,06 de media): leído en una nota de prensa que cita a Mallama, no en el trabajo [17].
- Que CelesTrak bloquee desde el 26 de marzo de 2026 las descargas repetidas: leído en una guía de terceros [21].
- Las pasadas de la Estación Espacial y de Tiangong de más de una semana adelante: los datos de hoy se equivocan cada vez más.
- El sustituto de verano (la noche de diciembre a 18,5° sur): vale si las órbitas están repartidas igual al norte y al sur, que es lo esperable pero no se comprobó.
- Cuántos Starlink se ven a ojo por hora desde un sitio oscuro como Fogg Dam.
- Las cifras de la Estación Espacial (de −0,9 a −3,9, de 2 a 4 minutos) salen de fuentes de divulgación, no de la NASA.

**De la luz**

- Cuánta luz da una calle con faroles (10 a 20 lux): de memoria.
- Que la noche natural sin luna, con las estrellas, dé unos 0,8 mililux: citado por un estudio de Balaguer y otros que se vio solo por el resumen del buscador.
- La luz de la ciudad sobre la azotea, estimada con el cielo parejo; se queda corta. Y no cuenta la luz directa de los faroles y las ventanas de al lado, que en una azotea puede ser mucho mayor.

## Fuentes

Consultadas el 2026-12-12.

**El brillo del cielo**

1. Falchi, F., Cinzano, P., Duriscoe, D., Kyba, C. C. M., Elvidge, C. D., Baugh, K., Portnov, B. A., Rybnikova, N. A. y Furgoni, R. (2016). "The new world atlas of artificial night sky brightness". *Science Advances* 2(6): e1600377. Datos: GFZ Data Services, doi:10.5880/GFZ.1.4.2016.001, licencia CC BY-NC 4.0. https://www.science.org/doi/10.1126/sciadv.1600377 (leído por el resumen y las notas de prensa: https://www.nps.gov/orgs/1207/06-10-2016.htm).
2. Lorenz, D. *Light Pollution Atlas 2025*. Mapas `NorthAmerica2025.png` y `Australia2025.png`. https://djlorenz.github.io/astronomy/lp/
3. Lorenz, D. "Color Scale" y "Bortle Scale vs. Zenith Brightness". https://djlorenz.github.io/astronomy/lp/colors.html y https://djlorenz.github.io/astronomy/lp/bortle.html (escala de colores: `colorbar.png` en la misma carpeta).
4. Wikipedia, "Bortle scale" (con Bortle, J. E. 2001, *Sky & Telescope*). https://en.wikipedia.org/wiki/Bortle_scale
5. Kyba, C. C. M., Ruhtz, T., Fischer, J. y Hölker, F. (2011). "Cloud coverage acts as an amplifier for ecological light pollution in urban ecosystems". *PLoS ONE* 6(3): e17307. CC BY. https://pmc.ncbi.nlm.nih.gov/articles/PMC3047560
6. Kyba, C. C. M., Ruhtz, T., Fischer, J. y Hölker, F. (2012). "Red is the new black: how the colour of urban skyglow varies with cloud cover". *MNRAS* 425(1): 701–708. https://academic.oup.com/mnras/article/425/1/701/1003276 (leído por el resumen).
7. Kyba, C. C. M. y otros (2023). "Citizen scientists report global rapid reductions in the visibility of stars from 2011 to 2022". *Science* 379: 265–268, doi:10.1126/science.abq7781. Leído por la nota de NOIRLab: https://kpno.noirlab.edu/news/noirlab2302
8. CienciaPR, "Increased light pollution harms training of future generations of Puerto Rican astronomers" (2023). https://www.cienciapr.org/en/node/121616 (leído por el resumen del buscador).

**Las estrellas y los planetas**

9. Birriel, J. J., Walker, C. E. y Thornsberry, C. R. (2014). "Analysis of Seven Years of Globe at Night Data". *JAAVSO* 42: 219, ec. 1 (de Schaefer 1990). https://apps.aavso.org/media/jaavso/2976.pdf
10. Hoffleit, D. y Warren, W. H. Jr. (1991). *The Bright Star Catalogue*, 5.ª ed. revisada. VizieR V/50, bajado del espejo https://vizier.cfa.harvard.edu
11. Mallama, A. y Hilton, J. L. (2018). "Computing apparent planetary magnitudes for The Astronomical Almanac". *Astronomy and Computing* 25: 10–24. https://arxiv.org/abs/1808.01973 (tablas 1 a 5).
12. Standish, E. M. y Williams, J. G. "Keplerian Elements for Approximate Positions of the Major Planets". JPL Solar System Dynamics. https://ssd.jpl.nasa.gov/planets/approx_pos.html

**Las lámparas**

13. Presidencia de la República Dominicana, "Gobierno lanza Programa Nacional de Eficiencia Energética con instalación de 254,000 luminarias tipo led", https://presidencia.gob.do/noticias/gobierno-lanza-programa-nacional-de-eficiencia-energetica-con-instalacion-de-254000 ; y El Nuevo Diario, "Edesur instaló más de 18,000 luminarias LED nuevas en 2023", https://elnuevodiario.com.do/edesur-instalo-mas-de-18000-luminarias-led-nuevas-en-2023/ (los dos leídos por el resumen del buscador).
14. Pacific Northwest National Laboratory para el Departamento de Energía de EE. UU. (2017). "Sky glow: a case of the blues". https://www.pnnl.gov/news-media/sky-glow-case-blues ; y "Spectroscopic study of the light-polluted night sky in Hong Kong" (2025, preprint). https://arxiv.org/abs/2510.18200 (los dos leídos por el resumen del buscador).

**Los satélites**

15. Lawler, S. M., Boley, A. C. y Rein, H. (2022). "Visibility Predictions for Near-future Satellite Megaconstellations: Latitudes near 50° Will Experience the Worst Light Pollution". *AJ* 163: 21. https://arxiv.org/abs/2109.04328
16. Mallama, A. y otros (2024). "The Brightness of Starlink Mini Satellites During Orbit-Raising". https://arxiv.org/abs/2405.12007 (leído por el resumen del buscador).
17. Mallama, A. y otros (2024). "Starlink Mini Satellite Brightness Distributions Across the Sky". https://arxiv.org/abs/2401.01546 ; la magnitud 7,06 en órbita, por ISPreview: https://www.ispreview.co.uk/
18. McDowell, J. "Starlink Statistics", actualizado el 2026-12-08. https://planet4589.org/space/con/star/stats.html
19. CelesTrak, "Current GP Element Sets": grupos `active` y `visual` ("100 (or so) Brightest"), bajados el 2026-12-12 (época de los datos: día 346 de 2026). https://celestrak.org/NORAD/elements/
20. NASA, "Spot the Station: Frequently Asked Questions", https://www.nasa.gov/general/spot-the-station-frequently-asked-questions/ ; Sky & Telescope, "Watch the International Space Station", https://skyandtelescope.org/astronomy-news/observing-news/watch-international-space-station/ ; The Planetary Society, "How to spot the ISS", https://www.planetary.org/articles/how-to-spot-the-iss (leídos por el resumen del buscador).
21. CelesTrak, "Usage Policy", https://celestrak.org/usage-policy.php ; y la guía de CASRAI, https://casrai.org/guides/celestrak (leídos por el resumen del buscador).
22. Jankovic, D. (2026). "How long can you trust a Starlink TLE? An empirical comparison of SGP4 and high-fidelity propagation against operator-updated truth across a megaconstellation". https://arxiv.org/abs/2605.19850 (leído por el resumen).
23. "Satellite TLE prediction" (proyecto con `gp_history` de Space-Track). https://cm-tle-pred.github.io (leído por el resumen del buscador).

**La luna y la luz en el suelo**

24. Krisciunas, K. y Schaefer, B. E. (1991). "A Model of the Brightness of Moonlight". *PASP* 103: 1033–1039, doi:10.1086/132921. https://articles.adsabs.harvard.edu/pdf/1991PASP..103.1033K (ecuaciones 1, 3, 14, 15, 20 y 21).
25. Kyba, C. C. M., Mohar, A. y Posch, T. (2017). "How bright is moonlight?". *Astronomy & Geophysics* 58(1): 1.31–1.32, doi:10.1093/astrogeo/atx025 (leído por el resumen y por la cita en [26]).
26. Jechow, A. y Hölker, F. (2019). "Snowglow—The Amplification of Skyglow by Snow and Clouds Can Exceed Full Moon Illuminance in Suburban Areas". *Journal of Imaging* 5(8): 69, doi:10.3390/jimaging5080069. CC BY 4.0. https://pmc.ncbi.nlm.nih.gov/articles/PMC8320966/

## El detalle

Cómo se leyó el atlas, cómo se contaron las estrellas y los satélites y cómo se calculó la luz: [[construccion/investigacion/m-0029/como-se-calculo|m-0029 — Cómo se calculó]], con los programas y sus salidas en `vault/construccion/investigacion/m-0029/datos/`.
