---
tipo: investigacion
encargo: m-0029
parte: qué se ve de noche desde una azotea de Santo Domingo (parte 2)
fecha: 2026-12-12
trajo: agente hijo de chief-of-staff (Claude Opus)
estado: terminado
---

# m-0029 — Cómo se calculó

Detalle de trabajo de la parte 2 del [[m-0029-la-luna-y-el-cielo-de-noche|encargo m-0029]]. La nota para leer es [[el-cielo-de-noche-en-santo-domingo|El cielo de noche en Santo Domingo]]. Aquí están los cuatro cálculos, con sus programas y salidas en `datos/`. Los programas se corrieron con Python 3.14, `numpy` y `sgp4` 2.27, en un entorno aparte.

## 1. La zona del atlas en cada lugar

`datos/muestra.sh` y `datos/resultado-zonas-del-atlas.txt`.

- Se bajaron los mapas de Lorenz 2025 de América del Norte (7° N a 75° N, 180° O a 51° O, 15 480 × 8 160 píxeles) y de Australia (48° S a 8° N, 94° E a 180° E, 10 320 × 6 720), a 1/120 de grado por píxel, y su escala de colores (`colorbar.png`). Son imágenes de 16 colores: un color por zona.
- Píxel = ((longitud − longitud del borde izquierdo) × 120, (latitud del borde de arriba − latitud) × 120). Se leyó con ImageMagick el píxel del lugar y el cuadro de 5 × 5 alrededor, unos 4,5 km de lado.
- Comprobación: Tucson centro da 7a y Gates Pass da 4b, lo esperable para una ciudad de un millón y una sierra a su orilla.
- Las coordenadas de los barrios son aproximadas, y no cambian el resultado: todo el cuadro de 5 × 5 es 7a o 7b.
- Los mapas de Lorenz no dicen licencia; por eso no se guardaron en `vault/recursos/`.

## 2. Las estrellas

`datos/estrellas.py`, `datos/resultado-estrellas-santo-domingo.txt` y `datos/resultado-estrellas-fogg-dam.txt`.

- Catálogo: Bright Star Catalogue, 5.ª edición (VizieR V/50), bajado del espejo de Harvard como tabla: 9 096 estrellas con magnitud. El servidor principal de Estrasburgo no respondía.
- Para cada estrella, en qué fracción de un giro del cielo (ángulo horario de 0 a 359°, cada grado) está sobre 0°, 20° y 30° de altura vista desde la latitud. Se suman las fracciones de las estrellas hasta cada magnitud. Da el promedio a lo largo de la noche y del año. No cuenta la luz que el aire se come cerca del horizonte.
- La magnitud límite sale de la ecuación 1 de Birriel y otros (2014), escrita en la nota.

## 3. Los satélites

`datos/pases.py`, `datos/resultado-satelites.txt` y `datos/resultado-estaciones-espaciales.txt`.

- Datos: CelesTrak, grupos `active` (15 771 objetos; 14 994 en órbita baja) y `visual` (155), bajados una vez el 2026-12-12 a las 21:10 hora de Santo Domingo. Época de los datos: día 346 de 2026. Los TLE bajados no se guardaron en el vault; se bajan de nuevo cuando haga falta.
- Solo órbita baja: más de 11,25 vueltas al día, o sea, por debajo de unos 1 700 km. La primera corrida sin ese filtro contaba los satélites de GPS y los geoestacionarios, que siempre están al sol y a medianoche daban 250 "iluminados". Son de magnitud 10 o más débiles: no se ven.
- Cada 30 segundos, de las 16:00 a las 8:00 hora local: posición con SGP4 (`SatrecArray`). Paso de TEME a coordenadas de la Tierra con el tiempo sidéreo medio (GMST), sin nutación ni movimiento del polo. El observador va sobre una esfera de 6 378 km. Para lo que se cuenta aquí, esos errores no pesan.
- Sol: fórmula de baja precisión del Astronomical Almanac, de unos 0,01°.
- Un satélite está al sol si no está detrás de la Tierra en una sombra cilíndrica (sin penumbra). Cuenta como "a la vista" si está al sol, sobre la altura mínima (10° o 30°), y con el sol más de 6° bajo el horizonte del observador.
- Un "paso" es cada tramo seguido en que un satélite está a la vista. Si sube sobre el umbral, baja y vuelve a subir, cuenta dos. Su duración es la del tramo, no la de todo el cruce de horizonte a horizonte.
- No se calculó el brillo: no se consiguieron las magnitudes estándar de McCants (`qsmag.zip` ya no está en su sitio). Por eso la nota separa "todos" de "los 155 más brillantes", y deja sin verificar qué parte de estos se ve desde la ciudad.
- **El verano:** propagar los datos de diciembre a junio de 2027 dio basura: miles de pasos de 30 segundos, por el roce con el aire mal modelado a seis meses. Se descartó, y eso mismo ilustra que los datos caducan. En su lugar, la noche de diciembre a 18,47° sur, con el sol en el mismo lugar: un sustituto de la noche de junio a 18,47° norte. Vale si las órbitas están repartidas igual al norte y al sur. Lo mismo, al revés, para Darwin (12,57° norte).
- Estaciones: la Estación Espacial y Tiangong, cada dos noches del 12 de diciembre de 2026 al 21 de enero de 2027. Más allá de una semana, las fechas son aproximadas.

## 4. La luz de la luna y de la ciudad

`datos/luz-de-luna.py` y `datos/resultado-luz-de-luna.txt`.

- El modelo de Krisciunas y Schaefer (1991), con las ecuaciones escritas al principio del programa. La ecuación 20 da la luz de la luna fuera del aire en pie-candelas, según el ángulo de fase; se pasa a lux con 10,764. La fracción iluminada F se pasa a ángulo de fase con F = (1 + cos α)/2.
- Luz en el suelo = luz fuera del aire × 10^(−0,4 k X) × seno de la altura, con X la masa de aire de la ecuación 14 y k = 0,25 magnitudes por masa de aire. El 0,25 está sin verificar; en Mauna Kea es 0,172.
- Sin el efecto de oposición (hasta 35 % más el día de luna llena) y con la distancia media de la luna. La luna en perigeo da un 15 % más (sin verificar).
- Brillo del cielo en el cenit por la luna: ecuación 15, con la separación luna–cenit igual a la distancia cenital de la luna. Se suma a un fondo como suma de luz, no de magnitudes.
- Luz de la ciudad en el suelo: L = 10,8 × 10⁴ × 10^(−0,4 m) cd/m², la conversión de Falchi y otros (2016), y E = π L. Eso supone el cielo igual de brillante en todas partes. Se queda corto, porque el horizonte de una ciudad brilla más que el cenit.
- Comprobación: con k = 0,172, la luna llena en el cenit da 0,267 lux, más 35 % de oposición = 0,36. Kyba, Mohar y Posch (2017) calcularon 0,32 lux para la superluna de 2016.
