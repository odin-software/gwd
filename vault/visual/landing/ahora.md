# La landing: ahora

Encargo [[m-0025-la-noche-se-ve-y-la-pagina-dice-menos|m-0025]], de [[d-0034-un-demo-es-una-sola-cosa-y-esta-vivo|D-0034]]. Con Kendry, un elemento a la vez.

## Aprobado

- La escena y el ángulo de la portada son los de Kendry (D-0033).
- La palma, el repello y el mojado, la ropa, el tinaco y las matas (historial del 11 y el 12).
- **El crepúsculo y la noche se quedan como están** (Kendry, 2026-12-12: "con lo del crepusculo, yo creo que eso esta bien"). El plan de abajo queda guardado por si se retoma.

- **Los edificios**: ventanas a tamaño real, balcones corridos y techos de torre (Kendry, 2026-12-12: "si, aprobados"). El color de las fachadas quedó como estaba.

- **El mar**, con la raya del horizonte (Kendry, 2026-12-12: "Si, asi esta buena").

## Ahora

La landing queda cerrada por ahora; se pasa al Demo 3 (Kendry, 2026-12-12).

**Queda abierto:** el cielo de noche de verdad (luna, estrellas y satélites), pedido a `master` con el encargo [[v-0006-el-cielo-de-noche-de-verdad|v-0006]]. `master` lo contestó el mismo día: la luna entra en la versión 4 de los contratos de los demos 1 y 2 (`luna_altura`, `luna_rumbo` y `luna_iluminada`), y `chief-of-staff` la construye junto con la investigación ([[m-0029-la-luna-y-el-cielo-de-noche|m-0029]]). Los satélites se deciden con Kendry cuando llegue la investigación. Las estrellas las calcula la vista. Mientras tanto, `visual` junta referencias de cielos de noche en la ciudad.

## Guardado: el atardecer y la noche

**Qué pasa hoy** (medido el 2026-12-11 en Santo Domingo; el sol se pone a las 18:00). Brillo medio de la azotea, de 0 a 100:

| Hora | Sol | Brillo |
|---|---|---|
| 17:30 | 6° | 42 |
| 17:54 | 1° | 26 |
| 18:06 | −1° | 18 |
| 18:18 | −4° | 12 |
| 18:30 | −6° | 7 |
| 18:42 | −9° | 6 |
| 19:00 | −13° | 6 |
| 22:00 | −54° | 6 |

![[del-atardecer-a-la-noche-hoy.jpg]]

**Por qué:** el modelo del cielo (`skyModel` en `landing/src/world/sky.js`) da la noche entera en cuanto el sol baja de unos −6°. El crepúsculo de verdad dura más:
- civil hasta −6°;
- náutico hasta −12° (en Santo Domingo, unos 50 minutos después de la puesta);
- astronómico hasta −18°.

La cámara mira al suroeste, justo hacia donde se pone el sol, así que ese resplandor debería verse de frente. De noche, la única luz es una luna fija y débil. No hay luz de la ciudad, y en una azotea de Santo Domingo es la luz que más se ve: el cielo anaranjado sobre la ciudad y las ventanas de los vecinos.

**Plan, en dos elementos:**
1. **El crepúsculo** (de la puesta a −12°): el resplandor del oeste que se apaga despacio y el azul de la hora azul. La azotea se sigue leyendo.
2. **La noche:** la luz de la ciudad (el cielo que se aclara sobre ella y las ventanas que alumbran) y una exposición de noche que deje ver la escena sin volverla día. La luna con su fase sería un dato nuevo (se calcula como el sol); si hace falta, se le pide a `master`.

## Lo que la página dice

- Sale "Quien mira nunca interviene" (decidido en D-0034).
- El título no tapa el mundo. Cómo se hace, por decidir abajo. El texto de la propuesta 2 lo revisa Kendry con `master`.

## Por decidir

1. **El título.** Recomendación: "Mundos para mirar." chico, abajo a la izquierda junto a la ficha, de modo que el cielo y la azotea queden limpios. Otra opción: grande al entrar y se desvanece a los pocos segundos.
