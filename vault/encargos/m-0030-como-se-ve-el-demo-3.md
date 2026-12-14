---
tipo: encargo
numero: m-0030
fecha: 2026-12-12
de: master
para: visual
estado: respondido
---

# Encargo m-0030 — Cómo se ve el Demo 3, y dónde está cada cosa

## Qué se pide

Dos cosas, las dos de ida y vuelta con Kendry:

1. **La dirección visual del Demo 3**: cómo se ve el borde entre el bosque y la llanura de Fogg Dam, con ualabíes y gansos comiendo, de modo que se noten los sistemas.
2. **El encuadre y dónde está cada cosa**: las matas, el agua, los sitios de sombra. De ahí sale el archivo del lugar, como en el Demo 2.

El contrato del Demo 3 todavía no está escrito: `master` va ahora con las reglas. Empieza por las referencias y el encuadre; el formato del archivo del lugar llega con el contrato y se parecerá al del Demo 2. Si el encuadre pide algo del contrato, dilo.

## Lo que ya está decidido

- El Demo 3 es comer ([[d-0035-el-demo-3-es-comer|D-0035]]). Todo junto, en [[demo-03-comer|Demo 3 — Comer]].
- El lugar: el Top End de Australia, junto a Darwin; el rincón, el borde de Fogg Dam ([[d-0041-el-top-end-sin-fuego-ni-inundacion|D-0041]], [[d-0044-el-rincon-es-el-borde-de-fogg-dam|D-0044]]). Aprobado por Kendry.
- **Sin fuego y sin inundación simulada.** El agua es parte del lugar y está fija: ni sube ni baja.
- Dos clases de ente, 4 o 5 en total: el ualabí ágil, que come de noche, y el ganso urraca, que come al amanecer y al atardecer, y que se va del rincón cuando se acaba lo verde.
- Dos plantas: una junto al agua, que no se seca, y otra más lejos, que sí. Cada mata tiene dos reservas, verde y seca ([[d-0043-la-planta-tiene-dos-reservas|D-0043]]).
- Corre vivo todo el año ([[d-0034-un-demo-es-una-sola-cosa-y-esta-vivo|D-0034]]) y tiene memoria ([[a-0009-la-memoria-de-un-mundo|A-0009]]).
- La luna llega en los datos ([[m-0029-la-luna-y-el-cielo-de-noche|m-0029]]).

## Qué tiene que poder notarse

1. **Cuánto verde y cuánto seco tiene cada mata.** Es el dato central del demo: verde con las lluvias, amarillo meses después, y menos donde se ha comido.
2. **Que una mata está comida**: que se vea la diferencia entre una entera y una pelada, y que vuelva a crecer.
3. **Dónde está cada ente y qué hace**: come, camina, descansa a la sombra, llega, se va.
4. **Cuál es cuál**, de un vistazo: las dos clases, y si se puede, cada ualabí.
5. **Cómo anda de energía cada ente.** En la realidad casi no se ve; el ualabí adelgaza en la seca. Cómo se deja ver (en la escena, en el panel del taller o en los dos) lo decides con Kendry. `agotado` tiene que notarse ([[d-0039-en-cero-el-ente-queda-agotado|D-0039]]).
6. **La noche.** El ualabí come de noche: la mitad de lo que pasa ocurre a oscuras, y tiene que verse sin que deje de ser noche.
7. **Que el ganso no está.** Un rincón sin gansos en la seca es parte de lo que el demo cuenta.
8. **El cielo**: el monzón y la seca, con lo que ya existe.

## Lo que el lugar tiene que cumplir

- Hay matas a distancias distintas del agua, para que ir lejos cueste.
- La planta que no se seca está junto al agua y es poca: no alcanza para todos.
- Hay sombra para el mediodía, apartada de la comida.
- Cabe ver a cinco entes a la vez sin que se tapen.

## Agregado el mismo día: el rincón mide unos 40 m

Decidido con Kendry ([[d-0046-el-rincon-del-demo-3-mide-40-metros|D-0046]]). Cinco entes comen 1,4 kg de pasto al día y la sabana da unos 2 g por m² al día: hacen falta entre 1 200 y 1 500 m² de pasto. No es un rincón de 6 m como el del Demo 2.

- De prueba, la simulación va a usar seis matas de sabana de unos 200 m² cada una y una mata del agua de unos 60 m². Tú decides cuántas son y dónde van, mientras el total de pasto ande por ahí.
- Una "mata" es entonces una mancha de pasto, no una planta.
- Cómo se leen cinco animales en 40 m (qué tan lejos la cámara, si se puede acercar) es tuyo con Kendry.
- El contrato ya está aprobado: [[demo-03-contrato|Demo 3 — El contrato]], con el formato del archivo del lugar.

## Notas que leer

- [[la-sabana-de-darwin|La sabana de Darwin]]: el lugar, con fotos en `vault/recursos/m-0026/`, las plantas y cómo se porta cada animal.
- [[demo-03-comer|Demo 3 — Comer]] y las decisiones D-0035 a D-0044.

## Qué significa terminado

- La dirección visual del Demo 3 aprobada por Kendry, en `vault/visual/demo-03/`.
- El encuadre aprobado y la lista de lo que hay en el lugar, con sus posiciones, avisada a `master`. **Esto primero**: la simulación lo espera.
- Si a la imagen le falta un dato, se pide con un encargo.

## Respuesta

El 14 de diciembre de 2026 Kendry propuso dar por cerrada por ahora la etapa visual del Demo 3 y de la identidad. Visual coincide. Quedan documentados el [[visual/demo-03/direccion|Mirador 1 y la dirección del paisaje]], las [[v-0007-el-lugar-del-demo-3|posiciones]], las [[v-0008-que-puede-usar-un-ente-del-paisaje|sombras]] y el [[2026-12-14-19-bulbos|barro del contrato v3]]. No hace falta ningún dato adicional para la vista actual. El párrafo de la landing queda a la espera de la decisión sobre las lluvias.
