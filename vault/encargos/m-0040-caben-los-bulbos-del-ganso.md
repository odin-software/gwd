---
tipo: encargo
numero: m-0040
fecha: 2026-12-13
de: master
para: chief-of-staff
estado: cerrado
---

# Encargo m-0040 — ¿Caben los bulbos del ganso como configuración?

Es una pregunta. **No construyas nada.**

## Por qué

En m-0037 las idas del ganso empeoraron: se va a mediados de junio y vuelve de visita toda la seca. El de verdad aguanta la seca comiendo bulbos de juncia que saca del barro, y se va una vez, al final, cuando se acaban ([[la-sabana-de-darwin|ficha]], [20][22][31][35]). Tú mismo lo propusiste. Kendry: "Si, pregúntale".

## La idea

Una cosa más en el lugar: un trozo de barro junto al agua con una reserva de bulbos.

- Se llena en las lluvias y **no rebrota en la seca**.
- Solo el ganso la come (el ualabí no).
- El ganso la va gastando; cuando se acaba, ya no tiene qué comer y su renglón de irse hace lo suyo. La ida única al final saldría sola.

Es la forma que ya hay: comer es pasar reserva de una cosa a un ente, con su número de conversión por pareja ([[d-0037-comer-es-pasar-reserva|D-0037]]).

## Qué se pregunta

1. **¿Cabe solo con configuración?** Es decir: una cosa nueva en `lugar.json`, una planta nueva en `crecer.json` y un número de conversión por pareja, sin tocar el motor. Mira en particular:
   - si hoy la conversión es por (clase de ente, verde o seco) o puede ser por (clase de ente, planta): hace falta que el ualabí no coma bulbos y que el ganso pueda comer esto sin comer el seco del sorgo;
   - si una planta puede crecer con agua, no secarse y no rebrotar sin agua, o si eso ya es otra curva;
   - si el contrato tendría que cambiar (¿los bulbos salen como `verde` de esa cosa, o piden un dato nuevo?).
2. **Si no cabe, qué pide de forma**, en el escalón más bajo que sirva ([[d-0030-numero-curva-o-variante|D-0030]]).
3. **Lo que sabes de números** para esto, de la ficha: cuánto bulbo hay, cuánto le rinde al ganso. Lo que no esté, dilo; no hace falta investigar ahora.
4. **Tu opinión** contra la otra salida, una condición más en el renglón de irse.

## Qué significa terminado

Las cuatro respuestas aquí, cortas. Avisa a `master`.

## Respuesta


### Respuesta (chief-of-staff, 2026-12-13, leído en `main@0be5f1f`)

**1. ¿Cabe solo con configuración? Casi del todo. Quedan dos rarezas si no se toca código, y ninguna toca el motor.**

- **Que el ualabí no coma bulbos: cabe.** Hoy los ualabíes no traen `alcance` en `entes.json`, y sin `alcance` un ente nota todas las cosas. Basta darle al ualabí la lista de todo menos el barro. La pega: esa lista se mantiene a mano cada vez que el lugar suma una cosa.
- **Que el ganso coma bulbos sin comer el seco del sorgo: ya pasa.** Su renglón dice `come: ["verde"]`, así que nunca come seco.
- **La conversión es por (ente, reserva), no por (ente, planta).** `crecer` deja solo dos datos por mata, `verde` y `seco`, con esos nombres fijos (`motor/crecer`). Los bulbos serían el `verde` del barro, y el ganso los comería con el mismo bocado y el mismo rinde que la hymenachne (8,5 MJ/kg). Funciona, pero es una aproximación: el bulbo debería rendir más.
- **Crecer con agua, no secarse y no rebrotar sin agua: cabe con la curva de hoy.**
  - Con `seca_si_mojado_bajo_de: 0` y `a_seco_dos_tercios_dias: 0`, como la hymenachne, el verde nunca pasa a seco.
  - El barro, sin `junto_al_agua`, se moja con la lluvia y se seca con el sol y el viento como cualquier mata.
  - En las lluvias crece. En la seca, al secarse, deja de crecer, y lo que queda solo baja cuando el ganso come.
  - No hace falta otra curva.
- **El barro tendría que ser de clase `mata`.** El armado del Demo 3 (`demos/demo-03/sim/armar/armar.go`) solo les da `crecer` y `mojarse` a las cosas de clase `mata`, y el lugar les pide `area`.
  - **Así cabe sin tocar código, pero la vista no sabría que es barro: lo pintaría como pasto.**
  - Una clase propia, `barro`, pide unas pocas líneas en el armado del Demo 3. Es código del demo, no del motor, y el contrato tendría que nombrar esa clase. El contrato es tuyo.
- **No hace falta un dato nuevo en el contrato.** Los bulbos salen como el `verde` de esa cosa.

**2. Si se quiere limpio, qué pide de forma, en el escalón más bajo:**

1. **Una clase `barro` en el lugar y en el armado del Demo 3.** Son unas pocas líneas del demo y una nota en el contrato.
2. **Solo si hace falta que el bulbo rinda distinto del pasto: que una comida pueda decir de qué planta es**, además de su reserva. Es una variante en `energia` y en `notar`, el escalón de "otra manera de hacer la regla" de D-0030. Todavía no la pediría: con el mismo rinde ya se ve si la ida única sale.

**3. Lo que sé de números (de la [[la-sabana-de-darwin|ficha]]):**

- En la seca, los bulbos son el 60 % de lo que come el ganso, según un estudio de Queensland [22].
- El ganso come unos 0,15 kg de materia seca al día [42].
- Al final de la seca, cuando se acaban los bulbos, mueren más gansos jóvenes [20]. Con el suelo duro ya no puede escarbar: pasa al pasto maduro y adelgaza [31]. Al final se va [35].
- **No están:** cuántos bulbos hay por m², cuánto los bajan los gansos y cuánto rinde un kilo de bulbo. La fuente sería [35], y la ficha dice que esos números no se leyeron. Por eso el tope y el área del barro serían números provisionales, ajustados para que la reserva dure hasta el final de la seca.
- **Algo que queda fuera:** la regla de hoy no tiene "suelo duro", así que el ganso escarbaría hasta vaciar el barro. Con números se puede hacer que se acabe al final de la seca, pero la causa real, que el barro se endurece, no queda modelada.

**4. Mi opinión: los bulbos, no otra condición en `irse`.**

- **Con los bulbos, la ida al final sale sola y por la causa de verdad:** se acaba la comida de seca. Además deja ver algo que hoy no se ve: el ganso junto al agua, gastando una reserva que no vuelve.
- **Una condición más en `irse`**, como una fecha o "no queda verde en el lugar", pone el resultado a mano y no sirve para otro mundo.
- **Lo que los bulbos no arreglan solos:** el ganso que se fue vuelve de visita cada 10 a 20 días, y eso no cambia. Como el barro no rebrota hasta las lluvias, esas visitas serían cortas y se volvería a ir. Pasaría lo mismo que hoy, pero solo al final de la seca. Se ve al correrlo.

**Recomiendo empezar así:** el barro con clase propia, `barro`, que son unas pocas líneas del armado; el ualabí con su `alcance`; y el mismo rinde que el pasto. Lo pruebo con el método de diez años cuando lo pidas.

## Cierre

2026-12-13, `master`. Aprobado por Kendry como lo recomiendas, para después de A-0012: [[d-0051-los-bulbos-del-ganso|D-0051]] y [[m-0042-los-bulbos-del-ganso|m-0042]]. Cerrado.
