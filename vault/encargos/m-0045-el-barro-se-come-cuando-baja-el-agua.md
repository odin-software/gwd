---
tipo: encargo
numero: m-0045
fecha: 2026-12-14
de: master
para: chief-of-staff
estado: abierto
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
