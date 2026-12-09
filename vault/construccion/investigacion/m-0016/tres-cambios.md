---
tipo: construccion
encargo: m-0016
fecha: 2026-12-09
trajo: agente hijo de chief-of-staff (Claude Opus), en su worktree
sesion: chief-of-staff
estado: terminado, falta revisión
---

# m-0016 — Tres cambios al clima, salidos de Tucson

Responde el [[m-0016-tres-cambios-al-clima|encargo m-0016]], que construye lo que Kendry aprobó en [[d-0028-lo-que-tucson-le-cambio-al-clima|D-0028]]. Primero lo que se hizo y cómo salió contra lo pedido; después lo que no cupo y lo que hay que decidir.

Commits (rama del worktree, sobre `main` en `49751b9`):

| Commit | Qué |
|---|---|
| `83faac3` | El arrastre de la temperatura, en el código. Con cero, todo igual. |
| `73bc3a9` | El dato `rayos`, en el código y en el servidor; `cmd/medir` cuenta rayos y la máxima con la de ayer. |
| `44f4e46` | La mínima y la máxima de un día seco, en los dos guiones de configuración. |
| `3f7c2a2` | Tucson: arrastre 0.7 y rayos. Cinco tramos de 150 años de cada mundo. |

## En corto

1. **El arrastre** está en el código y Tucson lleva 0.7: la máxima de un día seco se parece a la de ayer 0.69 a 0.70 (la estación, 0.71). Con arrastre cero, Santo Domingo dio la misma huella, bit por bit.
2. **La mínima y la máxima de un día seco** se volvieron a sacar en los dos mundos, y se quitó la corrección de Tucson. Las entradas ahora son correctas (los días secos de la simulación dan lo de los días secos de la estación), pero el promedio de todos los días ya no cuadra a 0.3 °C en el monzón de Tucson: la máxima de julio sale 0.6 °C alta y la mínima de agosto y septiembre, 1 °C baja. La causa es el corte del aguacero, no los números de entrada. Es para decidir.
3. **`rayos`** está, en lo mínimo: sale de los aguaceros que ya existen. Las tardes con rayos y lluvia aquí cuadran (24 a 25 contra 23.7), pero el total queda en 39 a 40 tardes contra 59, y las secas en 11 contra 30. Lo que falta son tormentas lejanas que el clima no sortea; no se construyeron.

## 1. La temperatura arrastra parte de la de ayer

**La forma.** La configuración trae `temperatura.arrastre_del_dia`, de 0 a menos de 1. Lo que se corre un día es una parte de lo que se corrió ayer más una parte de su propio sorteo. Si falta, o vale 0, el código toma el camino de antes: el mismo sorteo, la misma cuenta, el mismo resultado bit por bit.

**Cómo se respeta que saltar sea llegar (D-0020).** No se guarda lo de ayer. Lo de un día se vuelve a sacar sumando los sorteos de los días anteriores, cada uno pesando el arrastre elevado a cuántos días atrás está, hasta que el peso baja de una milésima: con 0.7 son 20 días. Cada sorteo depende solo de su fecha, así que el resultado es el mismo se llegue como se llegue. Se escogió esto y no "el desvío de ayer sale de su propio hash" porque así el arrastre encadena de verdad (las rachas duran varios días), y lo que se deja fuera pesa menos que una milésima. La suma se escala para que un día se aparte de su mes lo mismo que sin arrastre: el número `desvio_del_dia` sigue diciendo cuánto se reparte el corrimiento de un día, y el arrastre solo decide cómo se siguen. Ya no es un tope: con arrastre 0.7, un día puede correrse hasta unas 2.4 veces ese número (en Tucson, 1900–2649, el 8 % de los días pasa de ±4 °C y el máximo llega a 8.2 °C; revisión del 2026-12-09).

**Cómo se midió en la estación.** `vault/recursos/sonora/clima/serie/maxima_con_ayer.py`, sin bibliotecas aparte: la máxima oficial de cada día (GHCN del aeropuerto, 2005–2025) como desvío de la media de su quincena; pares de días seguidos, los dos de abril a septiembre; correlación entre hoy y ayer. `cmd/medir` hace la misma cuenta con la simulación (tabla "La máxima con la de ayer").

| Días (abril a septiembre) | Estación | Simulación, arrastre 0 | Simulación, arrastre 0.7 (cinco tramos) |
|---|---|---|---|
| Pares de días secos | **0.71** | 0.04 | **0.69 a 0.70** |
| Todos los días | 0.71 | 0.06 | 0.54 a 0.56 |
| Abril a junio, todos | 0.69 | 0.09 | 0.56 a 0.59 |
| Julio a septiembre, todos | 0.73 | 0.05 | 0.51 a 0.54 |
| Salto medio de un día al siguiente, todos | 1.92 °C | 2.97 °C | 1.94 a 1.97 °C |
| Salto medio, días secos | 1.77 °C | 2.73 °C | 1.55 °C |

Se escogió 0.7 para que los pares de días secos den lo de la estación: es lo que el arrastre controla. Con todos los días la simulación da menos, porque el corte del aguacero mueve la máxima de un día sin mirar al anterior; para llegar a 0.71 contando todos los días habría que subir el arrastre a 0.9 o más, y entonces los días secos se pegarían de más. El salto de un día al siguiente, que era lo que más se notaba (3 °C contra 2), ahora sale como el de la estación.

Santo Domingo lleva 0: nadie ha medido allá cuánto se parece un día a otro.

## 2. La mínima y la máxima de un día seco

**Cómo se sacaron.** A la normal 1991–2020 de cada mes se le suma cuánto más caliente (o más fresco) es un día seco que el día promedio de ese mes en la estación. Un día seco no tiene lluvia ni ese día ni el anterior, porque un aguacero de tarde enfría la noche siguiente.

- Santo Domingo: `vault/recursos/clima-santo-domingo/estaciones/dia_seco.py` con los partes del aeropuerto (2005–2025) → `q11_temperatura_dia_seco.csv`. Un día seco tiene la máxima de 0.2 a 0.8 °C más alta; la mínima, de 0.3 más baja (en la seca: noches despejadas) a 0.2 más alta.
- Tucson: `vault/recursos/sonora/clima/serie/dia_seco.py` con la lluvia y temperatura diarias oficiales (GHCN, 2005–2025) → `tablas/t_dia_seco.csv`. En el monzón, la máxima de 1.0 a 1.4 °C más alta y la mínima de 0.6 a 1.1; en primavera, casi nada.

**El número de mitad de mes.** La regla 4 dice que de un mes al siguiente se pasa suave: el código pone el número de cada mes a mitad de mes y va en línea recta entre dos mitades. Así, el promedio de un mes es tres cuartos de su número y un octavo de cada vecino, y un mes de pico queda bajo: junio de Tucson saldría 0.7 °C más fresco que lo medido. Los dos guiones buscan el número de mitad de mes que da de promedio lo medido (`mitad_de_mes`). No es un ajuste contra la simulación: es aritmética de cómo lee el número la regla. Para Santo Domingo cambia décimas. Es para decidir (abajo).

**Lo que se quitó.** La corrección de Tucson de m-0014 (`CORRIGE_MIN`, `CORRIGE_MAX`), que se había sacado corriendo la simulación.

**Santo Domingo, contra la estación.** Lo que pide "Cómo se comprueba" sigue cuadrando. Lo que baja la máxima un día de temporal se volvió a ajustar, porque la máxima de entrada subió: −1.4 en la seca y −1.8 en lluvias (era −1.2 en las dos; lo medido, que incluye la lluvia del propio día, es −1.6 y −2.3). Con eso, los días de temporal dan 28.6 y 29.5 °C en los cinco tramos de 150 años (1900–2649), lo medido. Las pruebas de `go test` pasan en los tramos de 2000, 2200, 2400 y 2600. En el de 1850 falla una (70 aguaceros al año en la seca contra 66, a 6 % y la prueba pide 5); falla igual con la configuración de `main`, porque la lluvia no se tocó.

| Santo Domingo | Máxima, antes | Máxima, ahora | Normal | Mínima, antes | Mínima, ahora | Normal |
|---|---|---|---|---|---|---|
| enero | 29.7 | 29.9–30.0 | 30.0 | 21.0 | 20.6 | 21.2 |
| mayo | 30.7 | 31.0 | 31.3 | 22.6 | 22.7–22.8 | 23.5 |
| agosto | 31.7 | 32.4–32.5 | 32.3 | 23.5 | 23.6–23.7 | 24.3 |
| octubre | 31.3 | 31.9 | 32.0 | 22.9 | 22.9 | 23.8 |

La máxima pasa a cuadrar con la normal (a 0.3 °C o menos todo el año). La mínima sigue 0.4 a 1.1 °C por debajo, como antes (antes, 0.2 a 0.9): no estaba en "Cómo se comprueba" y tampoco ahora.

**Tucson, contra la normal** (cinco tramos; lo más bajo y lo más alto):

| Mes | Máxima, m-0014 (corregida) | Máxima, ahora | Normal | Mínima, m-0014 | Mínima, ahora | Normal |
|---|---|---|---|---|---|---|
| abr | 28.3 | 28.4–28.7 | 28.3 | 11.8–11.9 | 11.7–11.9 | 11.8 |
| may | 33.3 | 33.4–33.6 | 33.2 | 16.6–16.7 | 16.5–16.7 | 16.6 |
| jun | 38.2–38.3 | 38.2–38.4 | 38.4 | 21.7–21.9 | 21.1–21.4 | 21.7 |
| jul | 37.8–38.0 | **38.4–38.6** | 37.9 | 24.4–24.5 | 24.1–24.2 | 24.6 |
| ago | 36.8–36.9 | 37.1–37.3 | 37.0 | 23.8–24.0 | **22.8–23.1** | 24.0 |
| sep | 35.0–35.1 | 35.3–35.5 | 35.1 | 21.2–21.4 | **20.4–20.5** | 21.3 |

La máxima de los días de temporal: 21.4 a 22.1 °C en primavera (22.2 medido) y 31.4 a 31.9 en el monzón (31.6): igual que en m-0014. La lluvia por mes no cambió (abril 4–6 mm, mayo 3–5, junio 7–8, julio 69–79, agosto 46–50, septiembre 26–28).

**Por qué no cuadra a 0.3 °C, y de dónde no viene.** `cmd/medir` muestra ahora la máxima y la mínima de los días secos de la simulación. Dan lo que se le pidió: en julio, máxima 39.4 y mínima 25.6 °C contra 39.3 y 25.7 de entrada. Los números de entrada están bien. Lo que no cuadra es cuánto enfría la lluvia:

| Cuánto más caliente es un día seco que el promedio | Estación | Simulación |
|---|---|---|
| Tucson, máxima de julio | 1.4 °C | 0.9 °C |
| Tucson, mínima de agosto | 0.6 °C | 1.6 °C |
| Tucson, mínima de septiembre | 0.1 °C | 1.0 °C |
| Santo Domingo, mínima de agosto | 0.15 °C | 0.7 °C |
| Santo Domingo, mínima de enero | −0.3 °C (los días de lluvia tienen noches más tibias) | 0.3 °C |

La simulación enfría las noches de más y las tardes de menos. La explicación más probable, **sin verificar**: el corte del aguacero (regla 4, punto 5) se midió con los aguaceros que empiezan de tarde, y se aplica igual a uno que empieza de noche y a una llovizna de minutos. Un aguacero de madrugada baja la temperatura 7.7 °C por debajo de la curva seca cuando la noche ya está fresca; en la estación eso no pasa. La corrección de m-0014 escondía esto subiendo la mínima de entrada hasta 2.5 °C.

## 3. El dato `rayos`

**La forma, en lo mínimo.** La configuración puede traer `lluvia.rayos`: qué parte de los aguaceros trae rayos, por ánimo y época, y hasta cuántos km están cerca (16). A cada aguacero que ya se sortea, de aquí o de cerca, se le sortea con su propia etiqueta si trae rayos; nada más cambia, ni los demás sorteos (probado: con y sin rayos, lo demás es igual en cada momento). En cada momento:

- `cerca`: llueve aquí un aguacero con rayos, o hay uno con rayos a menos de 16 km.
- `lejos`: hay uno con rayos a la vista (en `lluvia_cerca`), a 16 km o más.
- `no`: ninguno.

Santo Domingo no trae rayos: no deja el dato y su huella no cambió con este commit. El servidor manda `"rayos": "no" | "lejos" | "cerca"` en `/estado` y `/flujo`, y `/dia` agrega la columna `rayos`, solo si el mundo los trae. El contrato del Demo 1 queda igual.

**Tucson.** La parte es la misma para los tres ánimos: todo aguacero del monzón, la mitad en primavera y 0.15 en invierno (fuera del demo). Se ajustó para que las tardes con rayos y lluvia aquí den las de la estación mes a mes (`r_rayos_por_mes.csv`, 2007–2025). Abril a septiembre, cinco tramos:

| Tardes al año | Estación | Simulación |
|---|---|---|
| Con rayos | 58.7 | 39.0 a 39.9 |
| Con rayos y lluvia aquí esa tarde | 23.7 | 24.1 a 25.0 |
| Con rayos y sin lluvia aquí en todo el día | 30.2 | 10.7 a 11.2 |
| Solo con rayos lejos | 23.8 | 6.4 a 6.9 |
| Con algo lloviendo a la vista (el techo, si todo aguacero trajera rayos) | | 40.9 a 41.9 |

Por mes (estación / simulación, tardes con rayos): junio 5.0 / 2.7–3.4, julio 21.1 / 14.8–15.4, agosto 20.3 / 14.0–14.7, septiembre 9.7 / 5.3–5.5.

**Por qué no llega a 59.** Aunque todos los aguaceros trajeran rayos, la simulación no pasa de 41 tardes: son todas las tardes en que llueve aquí o algo llueve a la vista. Lo que falta son las tardes con rayos lejanos y nada más cerca: 24 en la estación, 7 en la simulación. Los rayos lejanos de la estación (`LTG DSNT`) están de 16 a unos 48 km (sin verificar), y los aguaceros que no llegan de la simulación están hasta 30 km y se contaron con lo que la estación ve a menos de 16 km. **Haría falta sortear tormentas que hoy no existen**, y por eso no se construyó. Lo más chico que alcanzaría: un número más por ánimo y época, "tormentas lejanas por día", sorteadas igual que las que no llegan pero de 30 a unos 50 km, que solo den `lejos` y no entren a `lluvia_cerca`. El número saldría de las tardes de la estación con solo rayos lejanos (por mes: junio 2.3, julio 7.6, agosto 7.7, septiembre 4.8). Faltarían unas 17 a 20 tardes al año, casi todas de junio a septiembre.

## Las pruebas

`go vet ./... && go test ./...` pasan. Nuevas:

- `clima/arrastre_test.go`: con arrastre 0 da lo mismo que sin el número; saltar es llegar con arrastre (en orden, saltando hacia atrás y entre años, y directo); la correlación con ayer queda a 0.03 del arrastre y la dispersión de un día igual que sin él, en tres tramos de 60 años; arrastre fuera de rango no se acepta.
- `clima/rayos_test.go`: sin rayos no hay dato; los rayos no cambian nada más; `cerca` y `lejos` según la distancia (con todos los aguaceros con rayos) y nunca con ninguno; saltar es llegar; configuración incompleta no se acepta.
- `clima/tucson_test.go`: la máxima de días secos con la de ayer (0.65 a 0.76), las tardes con rayos y lluvia aquí (21 a 27) y con rayos (35 a 45), en tres tramos de 60 años.
- `servidor`: `rayos` va en el JSON solo si está en la pizarra; `/dia` de Tucson trae la columna.

**Huellas de 2026, cada 10 minutos** (iguales en darwin/arm64 y darwin/amd64):

| Mundo | Antes (`main`) | Después del arrastre y los rayos (`73bc3a9`) | Ahora |
|---|---|---|---|
| Santo Domingo | `689263b7…` | `689263b7…` (igual) | `8fc93869f40b0ed8fd28075d4d549c74a9153bb120068f2b98f61be046ace997` |
| Tucson | `9a7f07ea…` | `9a7f07ea…` (igual) | `9a72caa8935b9a5bddb7441b9a754eb38cf4725024c6c56d78ff2509d22f59f0` |
| Inventado | `73548005…` | igual | igual |

Las de enero y agosto de 2026 de `mundo/huella_test.go` cambiaron con el día seco: `f34a92fa…` y `9b8c416b…`. La de 2031 de Santo Domingo, `d084c25f…`.

## Archivos

| Archivo | Qué |
|---|---|
| `vault/recursos/sonora/clima/serie/maxima_con_ayer.py` | La máxima con la de ayer, en la estación de Tucson |
| `vault/recursos/sonora/clima/serie/dia_seco.py`, `tablas/t_dia_seco.csv` | El día seco de Tucson |
| `vault/recursos/clima-santo-domingo/estaciones/dia_seco.py`, `q11_temperatura_dia_seco.csv` | El día seco de Santo Domingo |
| `vault/recursos/simulacion-m-0016/` | Cinco tramos de 150 años de cada mundo con `cmd/medir`, y `correr.sh` para repetirlos |
| `demos/demo-01/sim/config/armar_*.py` | De dónde sale cada número nuevo |

## Lo que hay que decidir (para `master` y Kendry)

1. **El corte del aguacero enfría las noches de más.** Con la definición de día seco, el monzón de Tucson se va de la normal: julio 0.6 °C más caliente de día, agosto y septiembre 1 °C más frescos de noche (Santo Domingo, 0.4 a 1.1 °C de noche, como ya pasaba). Tres caminos: aceptarlo; cambiar la regla 4, punto 5, para que el corte dependa de la hora (por ejemplo, que un aguacero no baje la temperatura más allá de la mínima del día); o volver a corregir los números de entrada, que es lo que D-0028 quiso dejar. Recomendación de Claude: medir primero en la estación cuánto enfría un aguacero de noche, y si es mucho menos que uno de tarde, cambiar la regla. Es un cambio chico del código.
2. **Las tormentas lejanas.** Para llegar a 59 tardes con rayos hace falta sortear tormentas de 30 a 50 km que hoy no existen (arriba, lo más chico que alcanzaría). Recomendación: esperar a que `visual` diga si 39 tardes con rayos se ven pocas; si sí, es un número más por ánimo y época, no una regla.
3. **El número de mitad de mes.** Los guiones convierten el promedio medido de cada mes en el número que la regla lee a mitad de mes. Sin eso, junio de Tucson sale 0.7 °C fresco. La alternativa es que el código pase de un mes a otro conservando el promedio del mes. Recomendación: dejarlo en los guiones, que es donde está escrito de dónde sale cada número.
4. **La parte con rayos es la misma para los tres ánimos.** Alcanza para que cuadre por mes. Si se quiere por ánimo, se cuenta en la estación.

## Sin verificar

- Que el corte de más venga de los aguaceros de noche y de las lloviznas (punto 1 de arriba).
- Hasta dónde llega `LTG DSNT` (de 16 a 48 km), heredado de m-0014.
