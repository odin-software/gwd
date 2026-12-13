# Las estrellas y los planetas de verdad

2026-12-12 · [[d-0045-el-cielo-de-noche-lo-real-se-calcula|D-0045]], decidida por Kendry con `master`: las estrellas reales en su sitio para la fecha, la hora y el lugar, pero solo las que se verían desde ahí; los planetas calculados por la vista; los satélites, verosímiles.

**Qué se cambió.**
- **Las estrellas:** se quitaron los puntos al azar del cielo y se pusieron las 5 080 estrellas hasta la magnitud 6,0 del catálogo Yale Bright Star (`catalogo-estrellas.js`, 107 KB). Cada cuadro se giran con el tiempo sidéreo y la latitud del lugar, y se corrige la precesión desde el año 2000.
- **Solo las que se verían:** la estrella más débil sale del brillo del cielo del lugar, con la fórmula de Schaefer de la nota de `chief-of-staff`. Santo Domingo, con 17,3 mag/arcsec², ve hasta la magnitud 3,4; Tucson, con 20,7, hasta la 6. Encima de eso:
  - el aire apaga las de abajo, un cuarto de magnitud por cada masa de aire de más;
  - el crepúsculo se come las estrellas entre −18° y −6° de sol;
  - la luna alta las apaga, más en un sitio oscuro;
  - las nubes las tapan, con la misma densidad que pinta el cielo.
- **Los planetas:** Mercurio, Venus, Marte, Júpiter y Saturno, con los elementos aproximados de JPL (válidos de 1800 a 2050) y su magnitud. Comprobado contra JPL Horizons el 13 de diciembre de 2026 a las 2:00 en Santo Domingo: Marte, exacto a la centésima; Júpiter, a 0,03°, y su brillo, −2,3 contra −2,28.
- **Los satélites, verosímiles:** solo con el sol entre −6° y −30° (abajo es de noche, arriba todavía les da el sol), cerca de 1,5 por hora, y cada uno cruza en 1 a 10 minutos.
- El brillo del cielo se lee del archivo del lugar de cada demo, `lugar.cielo.brillo` (m-0031). El de la configuración solo sirve mientras carga. De paso, la luna se suaviza entre un minuto y el siguiente, como el sol: antes habría saltado casi su propio ancho cada minuto.

**Dos tropiezos.**
- **Un `smoothstep` con los bordes al revés da cero en esta GPU.** Por eso las estrellas no tenían brillo. El mismo error estaba en el borde de la luna y en las cortinas de lluvia lejana, que con eso quizá nunca se vieron en Mac. Regla: en GLSL, `smoothstep(a, b, x)` siempre con a < b; para invertirla, `1.0 - smoothstep(...)`.
- **A las 22:00 del 29 de enero no salía ninguna estrella, y era lo correcto:** en el pedazo de cielo que ve la cámara (suroeste, bajo) no hay ninguna que se vea desde la ciudad a esa hora. A las 2:00 hay 13. Desde una azotea de Santo Domingo, mirando bajo, muchas noches casi no habrá estrellas.

![[estrellas-de-verdad.jpg]]
*29 de enero de 2027, 2:00, despejado: las que se ven desde Santo Domingo.*

**Estado:** aprobado y publicado (Kendry, 2026-12-12: "Si, manda eso a prod y seguimos").
