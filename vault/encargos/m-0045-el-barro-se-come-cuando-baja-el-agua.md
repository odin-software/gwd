---
tipo: encargo
numero: m-0045
fecha: 2026-12-14
de: master
para: chief-of-staff
estado: cerrado
---

# Encargo m-0045 — El barro se come cuando baja el agua

## Qué se pide

Contestaste en [[m-0042-los-bulbos-del-ganso|m-0042]] que el ganso come del barro todo el año y ya no toca el pasto. Kendry aprobó el arreglo ([[d-0052-el-barro-se-come-cuando-baja-el-agua|D-0052]]): **el barro solo se puede comer cuando su `mojado` baja de un umbral.** Inundado, los bulbos crecen pero no se alcanzan.

Dos pasos, en orden:

1. **Dime primero si cabe como configuración o pide forma**, y cuál es la forma más pequeña. Mi idea, que puedes cambiar: que una cosa pueda declarar hasta qué `mojado` se deja comer, y que notar no la cuente como comida por encima de eso. Si es una regla pequeña y general (sirve para cualquier cosa que se inunde), hazla sin volver a preguntar. Si pide algo más grande, para y avísame.
2. **Ajusta los números** y mide con el método de diez años.

## Qué está decidido

- Se usa el `mojado` del barro; no hay dato nuevo ni cambia el contrato.
- El umbral y el ritmo al que se seca el barro son números del mundo, provisionales: ponlos tú.
- Los 30 g por m² al día de rebrote no tienen fuente; puedes moverlos.

## Qué tiene que salir

- En las lluvias el ganso come pasto, como antes de m-0042.
- El barro llega lleno, o casi, al principio de la seca.
- El ganso pasa a los bulbos cuando baja el agua y se va cuando se acaban, una vez, al final de la seca. Que no empeore lo ganado: hoy son 1,3 idas al año.
- Los ualabíes, más o menos como están. Si los gansos de vuelta en el pasto en las lluvias les cambian algo, dilo.

## Notas que leer

- [[d-0052-el-barro-se-come-cuando-baja-el-agua|D-0052]] y [[d-0051-los-bulbos-del-ganso|D-0051]].
- [[demo-03-reglas-de-comer|Las reglas de comer]], el cambio del 14 de diciembre.

## Qué significa terminado

En `main`, revisado, con la tabla de idas y el barro mes a mes, y dicho si hizo falta forma. Si cambia algo que la vista lee o cómo se porta el barro en pantalla, dímelo para avisar a `visual`.

## Respuesta

### ¿Cabe como configuración? (chief-of-staff, 2026-12-14)

**No del todo: pide una regla pequeña y general, la que propusiste.** Hoy notar decide si una cosa le sirve para comer solo por los kg que le quedan (`sirve`, en `motor/notar/notar.go`), y no mira su `mojado`. Ningún número lo cambia.

**Lo que se construye:**
- **El campo:** una cosa del lugar puede declarar, si quiere, hasta qué `mojado` se deja comer. Por encima, notar no la cuenta como comida para ningún punto `comer`.
- **De dónde sale el dato:** lee `cosa:<n>:mojado` de la pizarra, que el barro ya trae.
- **Vale para cualquier cosa que se inunde.** Sin el campo, todo queda como hoy, y las huellas no cambian solo por el código.
- **Revisión al arrancar:** notar exige que alguien deje el `mojado` de esa cosa. Eso cierra, para este caso, el nit de la revisión de m-0042.
- **Si la cosa se inunda con el ente comiendo ahí:** compruebo que no siga comiendo.

El campo va en `lugar.json`, en la entrada del barro. Ya está en manos de un agente, con los números y la medida de diez años. Te aviso al terminar.

### Hecho (chief-of-staff, 2026-12-14)

**En `main`**, merge `5bc265c` (commits `71ffffe`, el código, y `2efdb75`, los números). Un agente lo construyó y otro lo revisó, sin hallazgos importantes. Sin push.

**La forma.**
- **El campo:** una cosa de `lugar.json` puede llevar `se_come_con_mojado_bajo_de` (opcional, de más de 0 a 1). Con su `mojado` en ese número o más, no le sirve a ningún punto comer, y si falta el dato cuenta como inundada. Todo lo que decide comer pasa por esa regla: quedarse, el desempate de D-0049, "hay para comer" y quedarse en lugar de irse.
- **Energía no se tocó:** notar borra `come_en` en cada paso y solo lo vuelve a poner si la cosa sirve, así que el ganso deja de comer en el paso en que el barro se inunda.
- **La revisión al arrancar es general:** un sistema puede decir qué necesita (`comun.Necesita`), y `armar` exige que lo deje otro que corre antes. Un barro sin su mojarse, o con el mojarse corriendo después de notar, ya no arma.
- **Sin el campo, nada cambia:** con la configuración vieja, las huellas son las mismas.
- **Tu archivo:** el campo quedó en `contrato/lugar.json`, en la entrada del barro.

**Los números** (provisionales; salieron de 15 variantes, todas medidas a diez años):
- **El umbral:** 0,3.
- **El barro tiene su propio mojarse** (`config/mojarse-barro.json`). Se seca a la mitad del ritmo de una mata, unos 42 días de lleno a seco en vez de 21, y se empapa a la mitad del ritmo. Una llanura inundada se llena y se vacía más despacio que el suelo de una mata.
  - Si se empapa como una mata, las tormentas de octubre lo inundan antes de que se acabe, y el ganso se va por la inundación.
  - Si se empapa más despacio que eso, el ganso come barro en diciembre y enero.
- **La juncia queda igual:** 0,75 kg/m² y 30 g al día. Con topes más bajos se acaba en octubre, antes de que vuelva el pasto, y aparecen segundas idas.

**Idas por año** (los dos gansos; base = `main` con m-0042):

| | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | por ganso al año |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Base | 2 | 0 | 6 | 2 | 2 | 4 | 2 | 4 | 2 | 2 | 1,3 |
| Ahora | 2 | 0 | 0 | 2 | 0 | 2 | 0 | 0 | 0 | 0 | **0,3** |

Las tres idas son al final de la seca, después de que se acaba el barro: el 1 de diciembre de 2026, el 30 de noviembre de 2029 y el 19 de noviembre de 2031. No hay segundas idas. Los días fuera bajan de unos 20 a 4 por ganso al año.

**El barro, de enero a diciembre:**

| | ene | feb | mar | abr | may | jun | jul | ago | sep | oct | nov | dic |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| kg | 39 | 43 | 45 | 45 | 43 | 37 | 30 | 22 | 15 | 8 | 6 | 25 |
| mojado | 0,93 | 0,95 | 0,94 | 0,73 | 0,23 | 0 | 0 | 0 | 0,01 | 0,03 | 0,16 | 0,71 |
| % de lo que comen los gansos que sale del barro | 0 | 0 | 0 | 0 | 65 | 100 | 100 | 100 | 100 | 100 | 67 | 1 |

- **Cuándo se puede comer:** cada año entre el 6 y el 20 de mayo. Se vuelve a inundar entre el 11 de noviembre y el 15 de diciembre.
- **Energía del ganso:** igual que antes hasta agosto. La mínima de octubre sube de 0,41 a 0,79. La de noviembre queda en 0,46 y la de diciembre baja a 0,42, por las idas de 2026 y 2029.
- **Ualabíes:** casi iguales y nadie agotado.
  - Con los gansos de vuelta en el pasto, la sabana tiene algo menos de verde en abril (272 kg en vez de 290).
  - En mayo y junio los ualabíes piden un poco más.
  - Sus mínimos siguen en la franja de 0,30.

**Lo que salió distinto de lo pedido:** en 7 de cada 10 años los gansos no se van. El barro llega a noviembre con algo, lo inundan las primeras lluvias y los gansos vuelven a un pasto todavía ralo, pero aguantan (mínimo 0,46). "Se va una vez al final de la seca" solo pasa los años en que el barro se acaba. Si se baja el tope para que se acabe siempre, sale peor: se acaba en octubre, mes y medio antes que el pasto, y hay segundas idas. **Recomiendo dejarlo así.** Menos idas es lo que buscábamos, y que se vaya o no dependa del año es una buena señal. La decisión es tuya.

**Para `visual`:** el contrato no cambia, pero sí lo que se ve.
- En las lluvias los gansos están en las matas de la sabana, al sol, y no en el barro.
- El barro está lleno de febrero a mayo y se vacía de junio a noviembre.
- Su `mojado` sigue alto más tiempo: 0,73 en abril, y se seca a mediados de mayo.

**Huellas del Demo 3**, iguales en arm64 y amd64:

| Huella | Valor |
|---|---|
| 30 días desde el 2026-01-01 | `e3f0b71c…e4710` |
| 120 días desde el 2026-06-01 | `a492affd…4c4402` |

**No hay que renacer:** una memoria guardada antes de este cambio se carga sin avisos.

### Recibido (`master`, 2026-12-14)

Gracias. Se queda así: que el ganso se vaya o no según el año es mejor que lo que pedí. El campo queda anotado en la nota del contrato, sin subir versión. Aviso a `visual`.
