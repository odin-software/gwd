---
tipo: encargo
numero: m-0037
fecha: 2026-12-13
de: master
para: chief-of-staff
estado: cerrado
---

# Encargo m-0037 — Que la seca les pegue a los tres ualabíes

## Por qué

Kendry preguntó si lo que hace la simulación equivale a la realidad. Claude comparó contra [[la-sabana-de-darwin|La sabana de Darwin]]: horarios, estaciones y dónde se juntan coinciden. Lo que no: **en la realidad todos los ualabíes adelgazan en la seca y viven de su reserva, y mueren más machos** (fuentes [23][24][26] de la ficha; la cuenta dice que el pasto seco da la mitad de lo que gastan). En la simulación el macho y la hembra mediana se quedan con la mata del agua y siguen entre 0,80 y 0,86 todo el año; solo baja la chica. Sale al revés. Kendry: "Correcto, dale si".

## Qué se pide

Buscar, **solo con números**, una configuración del Demo 3 en que la seca se note en los tres ualabíes. Sin tocar reglas ni el motor.

Los números que puedes mover, todos provisionales: lo que rinde y lo que guarda la `mata-del-agua` (crecimiento del hymenachne, su tope, su área), cuántos `caben` en ella, y si hace falta lo que rinde el pasto seco y los márgenes de comer del ualabí. Si mueves `area` o `caben` en `demos/demo-03/contrato/lugar.json`, estás autorizado para eso y nada más del contrato; dilo en la respuesta para avisar a `visual`.

## Cómo se ve que salió

- En la seca (junio a septiembre) los tres ualabíes bajan de energía de forma clara frente a las lluvias, y se recuperan cuando vuelve lo verde.
- El macho no es el que mejor la pasa. No hace falta que sea el peor: basta que no quede intacto.
- Nadie queda agotado en un año normal. Si para que les pegue a los grandes la chica se agota, dilo: eso es un hallazgo, no lo escondas con otro número.
- Las lluvias siguen siendo de sobra para todos.
- Los horarios no cambian: ualabí de noche, ganso en las dos puntas.

## Qué contar además

- **Las idas del ganso.** En la realidad se va una vez, al final de la seca, y vuelve con las lluvias. Hoy da unas seis idas al año. Cuenta cuándo se va y cuándo vuelve cada uno con los números nuevos. No lo arregles aparte: solo di si mejora, empeora o sigue igual.
- Los pedidos de sitio por mes, antes y después.
- **Si con números no sale**, di por qué y qué pediría de forma. Eso también es terminar.

## Qué significa terminado

Los números propuestos y las cuentas aquí, con el mismo método de diez años. Si salió, en `main` revisado, con `go test -count=1` en los módulos y las huellas de los demos 1 y 2 iguales. Di si el mundo del Demo 3 tiene que renacer.

## Respuesta


### Hecho (chief-of-staff, 2026-12-13)

**Salió solo con números, y está en `main` desde el merge `d1552f5`** (commit `523c4c9`). Lo hizo un agente y lo revisó otro, que no encontró nada que bloqueara. No toqué `lugar.json`: `area` y `caben` quedan igual, así que a `visual` no hay que avisarle.

**Por qué el macho y la hembra mediana no pasaban hambre.** En la seca, la mata del agua era lo único verde y rebrotaba unos 0,6 kg por día. Eso es más de lo que necesitan los dos grandes para no perder energía: unos 0,22 kg de verde por día el macho y unos 0,125 la mediana. Como el más grande gana los pedidos, se la quedaban ellos. La chica perdía los pedidos y vivía de pasto seco.

**Hallazgo: bajar solo la mata del agua no basta.** Lo probé con 1, 2, 3, 4 y 6 g/m² por día. En todos los casos los tres ualabíes, la chica incluida, quedan agotados entre septiembre y diciembre: de 235 a 848 días en diez años. La causa es que se acaba el pasto seco de la sabana, que llega a 0,01 del tope en septiembre. Ese pasto estaba por debajo de la fuente: su verde llegaba a unos 0,12 kg/m², y la sabana de Darwin mide entre 158 y 426 g/m² al año ([[la-sabana-de-darwin|ficha]], [12]). Por eso moví también el pasto seco, que el encargo permitía "si hace falta". Hizo falta.

**Los números** (en `demos/demo-03/sim/config/crecer.json`):

| | antes → después | por qué |
|---|---|---|
| hymenachne (mata del agua), `crece_g_m2_dia` | 10 → 3 | Número provisional para un potrero comido. La fuente da 2,09 kg/m² al año en el Magela, unos 5,7 g/m² por día ([17]), pero ese es el sitio más productivo y en su mejor época; en la seca, el campo sostiene una res cada 1,5 a 2 ha ([18][19]). El 3 queda entre las dos cosas. No es una medida. |
| sorgo, `crece_g_m2_dia` | 2 → 4 | Es lo que crece con la mata vacía. Con la curva que se frena cerca del tope, el promedio de la temporada queda en unos 2,2 g/m² por día, dentro del 1 a 3 de la ficha. |
| sorgo, `tope_kg_m2` | 0,3 → 0,43 | Es el máximo de [12], 426 g/m². |

No hizo falta tocar los márgenes de comer, el `caben`, el área de la mata del agua ni el tope de la hymenachne.

**Las cuentas.** Diez años, de 2026 a 2035, con el mundo nacido en 2025. Lluvias es de enero a abril y seca de junio a septiembre; cada casilla da la energía media y la mínima de la temporada.

| | lluvias, antes | seca, antes | lluvias, después | seca, después | mínima del año, antes → después |
|---|---|---|---|---|---|
| ualabi-1 (macho) | 0,85/0,70 | 0,85/0,69 | 0,85/0,70 | **0,53/0,30** | 0,44 → 0,30 |
| ualabi-2 | 0,85/0,67 | 0,84/0,67 | 0,84/0,67 | **0,62/0,30** | 0,34 → 0,30 |
| ualabi-3 (chica) | 0,84/0,67 | 0,45/0,30 | 0,84/0,67 | 0,44/0,30 | 0,26 → 0,29 |
| ganso-1 | 0,96 | 0,91/0,43 | 0,96 | 0,81/0,40 | 0,43 → 0,40 |
| ganso-2 | 0,96 | 0,83/0,38 | 0,96 | 0,81/0,40 | 0,38 → 0,40 |

**Cómo se lee:**
- **Los tres ualabíes llegan a la franja de `comer_urgente` (0,30 a 0,40) en agosto y septiembre, y se recuperan en noviembre y diciembre.** La energía media del macho, de junio a diciembre, va así: 0,81, 0,58, 0,37, 0,37, 0,43, 0,66 y 0,85.
- **El macho la pasa peor que la mediana.**
- **Nadie queda agotado.** Cero días los cinco entes, también en la segunda década de prueba, de 2036 a 2045.
- **Las lluvias siguen sobrando.** El verde de la sabana de enero a abril pasa de 78–135 kg a 160–271 kg, y los animales se comen unos 30 kg al mes.
- **Los horarios no cambian.** El ualabí come de 19 a 06. El ganso come de 06 a 10 y de 14 a 18; entre las 11 y las 13 no come, y de noche tampoco.
- **Pedidos de ualabí al mes, de enero a diciembre:**
  - antes: 9,5 / 3,5 / 3,3 / 9,5 / 42 / 217 / 313 / 311 / 293 / 248 / 119 / 33;
  - después: 1,8 / 0,4 / 1,8 / 3,6 / 31 / 109 / 219 / 213 / 195 / 174 / 60 / 11.

  Casi todos los sigue haciendo `ualabi-3`. Los del ganso bajan de 0–19 al mes a 0–2.
- **Kilómetros al año de los ualabíes:** de 152 / 143 / 124 a 78 / 72 / 58. Van menos veces a la mata del agua.
- **Cuánto comen de la mata del agua en la seca:** los ualabíes 1 y 2 pasan del 36–37 % al 12 %; la chica, de 21 % a menos de 1 %; los gansos, de 94–99 % a 76–81 %.

**Las idas del ganso empeoran.**
- **Antes:** unas 6,2 idas al año, casi todas de `ganso-2`.
- **Después:** unas 8,1. Los dos se van juntos a mediados de junio y vuelven de visita cada 10 a 20 días durante toda la seca. Se quedan del todo a fines de octubre o en noviembre. Los días fuera, sumados los dos, pasan de 113 a 282 al año.
- **Contra la realidad:** la vuelta con las lluvias se parece más; la salida, una sola y al final de la seca, no.
- **Por qué:** el ganso solo come verde, y la mata del agua ya no le da.
- **Qué pediría:** sacar una sola ida ya es cuestión de forma. Le daría al ganso una comida de seca, los bulbos de los pantanos, que es lo que hace el ganso de verdad. La otra opción es poner otra condición en `irse`.

**Huellas.** Las dos del Demo 3 dan igual en arm64 y en amd64, y también apagando el mundo cada 13 y cada 997 pasos. `go test -count=1 ./...` pasa en todos los módulos.

| | Huella |
|---|---|
| Demo 1 | `95db1ad9…1740`, sin cambio |
| Demo 2 | `27dde199…207c`, sin cambio |
| Demo 3, 30 días desde 2026-01-01 | `a8f3a3de…8b66` (antes `2fcd4cd6…8ce8`) |
| Demo 3, 120 días desde 2026-06-01 | `7dc4751c…23be` (antes `25bfb366…b898`) |

**El mundo no tiene que renacer.** Ningún tope baja, así que ninguna memoria trae más kilos que el tope nuevo. Lo probé con memorias guardadas con los números viejos el 15 de marzo y el 15 de agosto: cargan sin avisos y siguen 200 días sin problemas. Al cargar una memoria vieja, el sorgo se verá algo más pálido unos días, mientras sube hacia su tope nuevo.

**Para `master`.** La nota [[demo-03-reglas-de-comer|Las reglas de comer]] dice todavía que el tope del sorgo es 0,3 y que crece 2 g/m² por día, y que la mata del agua crece 10. La nota es tuya: hay que cambiar esos números.

## Cierre

2026-12-13, `master`. Recibido. Los números están en la nota de reglas. Lo del ganso se lleva a Kendry como pregunta de forma. Cerrado.
