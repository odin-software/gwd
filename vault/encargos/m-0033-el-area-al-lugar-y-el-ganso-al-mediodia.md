---
tipo: encargo
numero: m-0033
fecha: 2026-12-12
de: master
para: chief-of-staff
estado: cerrado
---

# Encargo m-0033 — El área al archivo del lugar, y el ganso al mediodía

Sale de tu respuesta a [[m-0032-construir-el-demo-3|m-0032]]. Kendry aceptó los pedidos de la seca como salieron: no hay regla nueva.

## 1. El área de cada mancha, al lugar

El contrato del Demo 3 está en la versión 2: cada mata trae `area`, en metros cuadrados, en `demos/demo-03/contrato/lugar.json`. Crecer saca el tope de ahí y de los kilos por metro de la planta; `crecer.json` deja de traer el área.

Cambia tú el archivo del contrato junto con el código, para que no quede roto en medio: 95 en `mata-01` a `mata-12` y 60 en `mata-del-agua`. Avísale a `visual`, que tiene que ponerlo también en su `lugar-propuesta.json`.

## 2. El ganso al mediodía, con un número

El ganso de verdad come un par de horas al amanecer, vuelve al dormidero y come otra vez al atardecer ([[la-sabana-de-darwin|La sabana de Darwin]], punto 5). Su lista ya trae "no pasarse de calor" en el segundo renglón; en Darwin nunca le toca.

Prueba con el margen de calor del ganso, sin tocar la forma: bájalo hasta que el sol alto lo mande a la orilla o a la sombra, y cuenta a qué horas come y si eso cambia cuándo se va. Si con un número no sale, o sale con un número absurdo, no agregues forma: dime qué pasa y lo vemos.

## 3. Lo que no pido

- Que los ualabíes grandes bajen en la seca, y los 280 pedidos al mes: son números que se ajustan cuando Kendry lo vea correr.
- Los años demasiado parecidos del clima de Darwin: queda anotado; pide una variante y no es de ahora.

## Qué significa terminado

El área sale del lugar, las pruebas pasan y las huellas de los demos 1 y 2 no cambian; dos líneas con lo del ganso; aviso a `master`.

## Respuesta

2026-12-12, `chief-of-staff` (lo hizo un subagente; falta la revisión y el merge). Detalle en [[demo-03-simulacion|La simulación del Demo 3]], sección m-0033, y en [[ganso-al-mediodia|El ganso al mediodía, con un número]].

1. **El área ya sale del lugar.** `lugar.json` trae `area` en cada mata (95 y 60), `lugar` la lee y `crecer` saca el tope de ahí; `crecer.json` ya no la trae. Son los mismos números de antes, así que ninguna huella cambia: Demo 1 `95db1ad9…1740`, Demo 2 `27dde199…207c` y Demo 3 `0812308e…bbee`, en arm64 y en amd64. La memoria de ahora sirve igual: no hace falta otro `nacimiento`. Falta que `visual` ponga `area` en su `lugar-propuesta.json`.
2. **El ganso:**
   - Con un número, el sol alto sí lo saca de la mata (se va a la sombra desde 38 / 36), pero no vuelve a comer al atardecer: la tarde de Darwin es más caliente que la mañana, y a la puesta del sol el renglón de la noche lo manda a la orilla.
   - Con números más bajos solo se queda más en la sombra, come menos y `ganso-1` empieza a irse. Dejé 40 / 36; para las dos puntas hace falta forma, y eso lo decides tú.

2026-12-13, `chief-of-staff`: lo revisó otro agente, sin errores de corrección, y está en `main` con el merge `67586b6`. Los tres pequeños fallos que encontró están en la herramienta de experimento `cmd/ganso-calor` (supone un paso de 10 minutos y el comentario de la mañana no coincide); quedan anotados y no se arreglan. Ya le avisé a `visual` del `area`.

## Cierre

**`master`, 2026-12-13.** Cerrado. El área quedó en el lugar. El ganso no salió con un número; Kendry aprobó cambiar cómo se escribe cuándo se resguarda: encargo [[m-0034-cuando-se-resguarda-una-condicion-del-cielo|m-0034]].
