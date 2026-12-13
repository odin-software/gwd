---
tipo: visual-elemento
demo: 3
elemento: pasto
estado: en prueba
---

# El pasto

El primer elemento del Demo 3. Cada mata del contrato es una mancha de pasto hecha de miles de matitas, y se dibuja con los dos números del contrato: `verde` y `seco`, fracciones de su tope ([[demo-03-contrato|contrato]]). Referencias escogidas por Kendry: p1, p3, p7, p8 y p11 ([[visual/demo-03/referencias-pasto|referencias del pasto]]).

## Cómo se ve (propuesta de Claude, prueba 1)

- **Cuánto queda** (verde + seco) decide la altura y cuántas matitas siguen en pie. Una mancha comida queda baja y rala, con la tierra entre las matitas (p7). Llena, el sorgo mide unos 1,8 m, y la hymenachne, unos 0,7 m.
- **Qué parte es verde** decide el color: verde con la cresta rojiza de espigas en las lluvias (p1) y paja canela en la seca (p3). De verde a seco cambia el color, no la forma; lo seco se inclina un poco, sin caerse.
- **La mata del agua** es hymenachne, verde lima, tupida y más baja (p8).
- **De lejos** las matitas son menos y más anchas, para que el pastizal se lea como manchas suaves y no titile (p11).
- **El borde de cada mancha** es más bajo y más ralo, para que las manchas se junten sin raya: juntas son un solo pastizal.
- Lo que no es de nadie (fuera de las 13 matas) sigue la época, pero no lo come nadie.

Colores sacados de las fotos (promedio de una zona, sRGB): sorgo verde (145, 143, 75); cresta (109, 88, 60); seco (125, 92, 66); tierra (124, 104, 94). Medido en la prueba a las 10:00: el seco da (109, 84, 55) y la tierra (123, 100, 83), cerca. El verde se corrió a propósito hacia el verde: con el promedio de la foto, las lluvias y el comienzo de la seca no se distinguían.

## Prueba 1 (2026-12-12)

Página: `demos/demo-03/vista/pruebas/pasto/`, con `pasto.js`. El encuadre es el aprobado. Los árboles, el bosque, el agua y los animales son formas provisionales, puestas solo para tener escala.

| Lluvias | Empieza la seca | Seca |
|---|---|---|
| ![[prueba-1-lluvias-10.jpg]] | ![[prueba-1-bajada-10.jpg]] | ![[prueba-1-seca-10.jpg]] |

| Seca, comida cerca del agua | Mosaico | Seca comida, 7:12 |
|---|---|---|
| ![[prueba-1-comida-10.jpg]] | ![[prueba-1-mosaico-10.jpg]] | ![[prueba-1-comida-7.2.jpg]] |

## Prueba 2: por manchas, no parejo (2026-12-13)

Kendry, después de verla con la simulación: "necesitamos para que se sienta real, algo de variación en la distribución del estado del pasto, obviamente believable y que sea como así estilo un mask".

- **Tres máscaras de ruido**, fijas para cada lugar del suelo. **Comer** hace claros de 2 a 4 m. **Secarse** va en manchas de 6 a 10 m. **El alto del lugar** son ondas suaves de 8 a 12 m.
- Las dos primeras ordenan las matitas dentro de su mata, así la fracción comida o seca de la mancha es la que dice la simulación. Cuando una mata pierde un 30 %, se come el 30 % de sus matitas, siempre por los mismos claros, y no baja todo parejo.
- **Lo que falta de una mata se lee distinto según la época.** Cuando está verde, lo que falta es pasto que todavía no creció, y toda la mancha queda más baja. Cuando está seca, lo que falta es lo comido: claros de rastrojo y tierra entre matas enteras (p7). En la hymenachne, que no se seca, lo que falta es siempre comido.

| Lluvias | Empieza la seca | Mosaico |
|---|---|---|
| ![[prueba-2-lluvias-10.jpg]] | ![[prueba-2-bajada-10.jpg]] | ![[prueba-2-mosaico-10.jpg]] |

| Seca, comida cerca del agua | La misma, 7:12 |
|---|---|
| ![[prueba-2-comida-10.jpg]] | ![[prueba-2-comida-7.2.jpg]] |

## Prueba 3: más variedad y menos brillo (2026-12-13)

Kendry: "aún me queda todo como medio igual, tal vez es el color del mundo que está como muy bright… tal vez necesitemos más variedad en grupo de tamaños".

Causas, según Claude: las matitas eran todas la misma forma con tamaños parecidos, todo el verde era igual de verde, y el brillo estaba subido para igualar fotos de día nublado.
- **Tamaños por grupos:** un 20 % de pasto bajo entre las matas, matitas, y macollos grandes, altos y anchos que se juntan donde sube un ruido de 1,5 m.
- **Hojas secas dentro de lo verde:** un 12 % siempre (hojas viejas), y más a medida que la mata se seca. Lo verde deja de ser plano.
- **Tono por matita:** unas tiran a azulado y otras a amarillento, en grupos de unos 2 m.
- **Manchas grandes de más y menos luz**, de 8 a 12 m, para que de lejos no sea parejo (p11).
- **Menos brillo:** exposición de 1,35 a 1,2, el pasto de 1,3 a 1,12, y las puntas lima más apagadas.

| Lluvias | Empieza la seca | Mosaico | Seca comida, 7:12 |
|---|---|---|---|
| ![[prueba-3-lluvias-10.jpg]] | ![[prueba-3-bajada-10.jpg]] | ![[prueba-3-mosaico-10.jpg]] | ![[prueba-3-comida-7.2.jpg]] |

## Decidido

- **El sorgo va a su altura real.** Kendry, 2026-12-12: "si, dejalo real".

## Antes por decidir

1. **¿El sorgo a su altura real?** Con 1,8 m tapa al ualabí (0,7 m) y al ganso: en el pasto entero no se ven, y solo aparecen donde ya se comió. Es lo que pasa en Fogg Dam. Recomendación: dejarlo real, porque comen donde el pasto está corto y ahí sí se ven. Además, lo que el demo cuenta (comer abre el pasto) queda a la vista.
