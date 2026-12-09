---
tipo: investigacion
encargo: m-0018
fecha: 2026-12-09
trajo: agente hijo de chief-of-staff (Claude Opus)
sesion: chief-of-staff
estado: terminado, falta revisión
---

# m-0018 — Cuánto enfría un aguacero según la hora

Responde el [[m-0018-cuanto-enfria-un-aguacero-de-noche|encargo m-0018]]. Primero el relato y la propuesta; después las tablas, de dónde sale cada número y lo que queda sin verificar. Lo que se dice del código es cierto en `main` en `6a22bb3` (2026-12-09). El repositorio no se tocó: las variantes se probaron en una copia de la simulación fuera del repositorio.

## En corto

1. **Sí depende de la hora, y mucho.** En la estación, un aguacero de tarde baja la temperatura casi 3 °C en Santo Domingo y casi 9 °C en Tucson. Uno que empieza de noche o de madrugada en Santo Domingo **no la baja nada** (menos de 0.2 °C). En Tucson baja algo de noche, de 1 a 2 °C sobre lo que ya había bajado. Del atardecer (18:00 a 20:00), cerca de la mitad que de tarde.
2. **La simulación hoy corta igual a cualquier hora:** 2.5 a 3.4 °C en Santo Domingo y 6 a 8 °C en Tucson, sea a las 15:00 o a las 2:00. De ahí salen las noches frías.
3. **Propuesta, lo más simple que cuadra:** que el corte se multiplique por lo alto que va el día sobre su mínima, de 0 (en la mínima) a 1 (en la máxima), **a la hora en que empezó a llover o a la de ahora, la que esté más alta**. Así, de tarde corta lo de siempre; de madrugada, casi nada; y si llueve de mañana, el día que sube después sí lo siente. No pide números nuevos: el corte que trae la configuración es el de tarde, que es donde se midió.
4. **Cuánto mejora** (cinco tramos de 150 años de cada mundo): en Santo Domingo la mínima del mes pasa de quedar hasta 1.1 °C baja a quedar a 0.4 °C o menos de la normal. En Tucson, agosto y septiembre pasan de 0.9 a 1.2 °C bajos a 0.2 o menos; junio, de 0.3 a 0.6 bajo a 0.1 a 0.3. **Julio queda 0.6 a 0.7 °C alto** (hoy, 0.4 a 0.5 bajo). Las máximas no cambian: la de julio de Tucson sigue 0.5 a 0.7 °C alta. La máxima de los días de temporal se queda donde estaba.
5. **Lo que no arregla:** julio de Tucson, que sale caliente de día y ahora también de noche. La lluvia de aquí no alcanza para enfriarlo como en la estación. Es otra cosa (abajo, en "Lo que queda").

Recomendación: cambiar el punto 5 de la regla 4 con la variante "la más alta de las dos". Es un cambio chico del código (una multiplicación dentro del corte) y no toca la configuración. Pasan todas las pruebas menos las dos huellas, que cambian, como debe ser.

## 1. Cómo se midió en la estación

Con la misma cuenta con que se midió el corte que usa la simulación (regla 4, punto 5), y con los mismos datos: los partes del aeropuerto de Las Américas 2005–2025 (`clima-santo-domingo/estaciones/analizar.py`, tabla `q6_aguacero_de_dia_compuesto`) y los de KTUS 2005–2025 (`sonora/clima/serie/analizar.py`, tabla `t_aguacero`). El guion nuevo, `vault/recursos/m-0018/caida_por_hora.py`, repite esa cuenta sin bibliotecas aparte:

- La temperatura de cada hora es la del parte rutinario más cercano a la hora. Hora local UTC−4 en Santo Domingo y UTC−7 en Tucson. En Santo Domingo se dejan fuera los días de tormenta tropical, como entonces.
- Un aguacero empieza con el primer parte con lluvia y se une al siguiente si hay menos de 60 minutos secos.
- Se mira la temperatura k horas después de la hora en que empieza (redondeada hacia abajo). k = +1 es la primera hora de lluvia: el "cae unos 3 °C" de la regla.
- Se compara con la media de la misma hora y el mismo mes en días secos.

**La comprobación.** Con los aguaceros de 9:00 a 17:00 (Santo Domingo) y de 11:00 a 20:00 (Tucson) y el día seco de entonces, el guion da los mismos números que la configuración: −2.898 y −3.571 en Santo Domingo, −7.66 en el monzón de Tucson, con los mismos casos (737, 1 420, 486). `perfil.py` los vuelve a escribir en la forma de la configuración, igual salvo una milésima de redondeo.

**Lo nuevo:**

- Se cuentan los aguaceros que empiezan a cualquier hora, en grupos de 3 horas.
- Se usa el día seco de [[d-0028-lo-que-tucson-le-cambio-al-clima|D-0028]]: sin lluvia ese día ni el anterior. El corte de hoy se midió contra "sin lluvia ese día"; la diferencia está en el punto 4 de abajo.
- Se separan los aguaceros **aislados**, sin lluvia en las 12 horas antes. Un aguacero de noche suele venir después de uno de tarde, y entonces la noche ya estaba fría por el primero. Lo que importa para la regla es lo que hace cada aguacero por su cuenta, porque en la simulación los cortes no se suman: manda el más hondo.

## 2. Lo medido, por hora de inicio

Aguaceros aislados, contra el día seco de D-0028. Grados contra un día seco a esa misma hora. "Antes" es k = −1, la hora antes de la hora en que empieza.

**Santo Domingo, época de lluvias**

| Empieza | Casos | Antes | Primera hora | 3 h después | 6 h después | 10 h después |
|---|---|---|---|---|---|---|
| Tarde (12–17) | 710 | −0.7 | **−3.7** | −3.1 | −1.8 | −0.8 |
| Atardecer (18–20) | 221 | −0.9 | **−1.8** | −1.4 | −0.8 | −0.4 |
| Noche (21–2) | 240 | +0.2 | **−0.1** | +0.1 | 0.0 | −0.6 |
| Madrugada (3–5) | 94 | +0.6 | **+0.4** | +0.1 | −1.0 | −1.7 |
| Mañana (6–11) | 320 | −0.1 | **−1.9** | −2.2 | −2.3 | −1.3 |

**Santo Domingo, época seca**

| Empieza | Casos | Antes | Primera hora | 3 h | 6 h | 10 h |
|---|---|---|---|---|---|---|
| Tarde (12–17) | 407 | −0.7 | **−2.9** | −2.1 | −1.2 | −0.3 |
| Atardecer (18–20) | 128 | −0.6 | **−1.5** | −0.9 | −0.2 | +0.3 |
| Noche (21–2) | 120 | +0.3 | **+0.1** | +0.5 | +0.4 | −0.2 |
| Madrugada (3–5) | 72 | +0.6 | **+0.6** | +0.7 | −0.5 | −1.0 |
| Mañana (6–11) | 173 | +0.3 | **−1.0** | −1.5 | −1.6 | −0.7 |

**Tucson, monzón**

| Empieza | Casos | Antes | Primera hora | 3 h | 6 h | 10 h |
|---|---|---|---|---|---|---|
| Tarde (12–17) | 234 | −2.3 | **−8.7** | −8.0 | −5.5 | −2.9 |
| Atardecer (18–20) | 136 | −2.1 | **−6.7** | −5.1 | −2.6 | −1.0 |
| Noche (21–2) | 96 | −1.9 | **−3.7** | −2.9 | −1.8 | −2.5 |
| Madrugada (3–5) | 23 | −0.8 | **−1.7** | −2.6 | −5.6 | −6.7 |
| Mañana (6–11) | 53 | −1.2 | **−4.9** | −7.4 | −7.5 | −6.1 |

**Tucson, primavera** (pocos casos: se ve la forma, no los décimos)

| Empieza | Casos | Antes | Primera hora | 3 h | 6 h | 10 h |
|---|---|---|---|---|---|---|
| Tarde (12–17) | 48 | −1.4 | **−6.3** | −6.1 | −3.8 | −0.7 |
| Atardecer (18–20) | 21 | −2.9 | **−6.7** | −5.3 | −2.8 | −0.5 |
| Noche (21–2) | 21 | −2.3 | **−3.1** | −1.7 | −0.5 | −3.7 |
| Madrugada (3–5) | 6 | +0.8 | **−0.4** | −3.1 | −6.6 | −6.5 |
| Mañana (6–11) | 9 | −1.5 | **−5.5** | −8.9 | −10.0 | −9.8 |

**Cómo se lee:**

- **De tarde** cae de golpe y tarda en volver. En Santo Domingo baja a la mitad en 5 a 6 horas y casi desaparece a las 10 o 12. En Tucson baja a la mitad en unas 7 horas y a las 12 sigue 2 °C abajo. Es el corte que ya tiene la regla.
- **Del atardecer**, la mitad que de tarde, y vuelve en unas 4 a 6 horas.
- **De noche y de madrugada, en Santo Domingo, nada.** La noche ya está casi en su mínima: no hay de dónde bajar.
- **En Tucson, de noche, un escalón de 1.5 a 2 °C** sobre lo que ya había bajado. Vuelve en 3 a 4 horas a donde estaba antes, que no es cero: esas noches ya venían 2 °C más frescas aunque no hubiera llovido en 12 horas. La explicación más probable, sin verificar, es el aire frío que mandan las tormentas de cerca.
- **De mañana**, la caída es chica al principio, pero el día que sube después queda frío: 2 °C en Santo Domingo y 7 a 10 °C en Tucson, por horas. Parte de eso es que un día que amanece lloviendo suele ser de temporal, cosa que la simulación ya pone con el ánimo; sin verificar cuánto.
- Contando todos los aguaceros y no solo los aislados, los números de tarde son casi iguales. Los de noche salen más fríos "antes" (−4.3 en el monzón, −0.9 en Santo Domingo), porque vienen después de uno de tarde: la primera hora no baja más que antes. La tabla con todos está en `caida_*.csv` y sale con `resumir.py`.

## 3. Lo que hace hoy la simulación

En `demos/demo-01/sim/clima/clima.go`, función `temperatura`: el corte de cada aguacero sale de la tabla `temperatura.aguacero` de su época, por los minutos desde que empezó, y manda el más hondo. No mira la hora del día ni lo cerca que está la curva de su mínima. Un aguacero a las 2:00 corta los mismos 3.6 °C que uno a las 14:00.

Medido en la simulación con la misma cuenta (`porhora`, abajo): la primera hora baja de 2.3 a 2.9 °C en la seca de Santo Domingo, de 3.0 a 3.4 en lluvias y de 6.1 a 7.0 en el monzón de Tucson, a cualquier hora de inicio. Con eso, las noches de lluvia salen hasta 3 °C bajo un día seco en Santo Domingo, cuando en la estación quedan igual.

## 4. La propuesta

**Cómo diría la regla 4, punto 5** (en negrita lo nuevo):

> 5. **Un aguacero la corta.** Empieza a refrescar unas horas antes, cae de golpe cuando empieza a llover y se recupera despacio. La caída no depende de qué tan fuerte llueve. **Sí depende de qué tan alto va el día: el corte se multiplica por lo que la curva va sobre la mínima del día, de 0 en la mínima a 1 en la máxima, a la hora en que empezó a llover o a la de ahora, la que esté más alta. De tarde corta todo; de madrugada, casi nada.**

**Por qué "la más alta de las dos" y no una sola:**

- *A la hora en que empezó:* un aguacero de tarde sigue cortando de noche lo que corta hoy. Así la vuelta de un aguacero de tarde queda como la medida, que es de donde salen los números.
- *A la de ahora:* un aguacero de madrugada no corta casi nada al caer, pero el día que sube después sí lo siente, como en la estación.

**Números:** no cambian. El corte que trae la configuración se midió con aguaceros que empiezan de 9:00 a 20:00, cuando la curva va alta. Con el factor, esos casi no cambian; los de noche son los que bajan. Lo único que cambia son las dos huellas de `mundo/huella_test.go` (enero y agosto de 2026); todas las demás pruebas pasan con la variante.

**En el código** (lo que se probó, en la copia): dentro del bucle del corte, `x *= max(posicion(t), posicion(a.Inicio))`. Ahí, `posicion` es (temperatura de la curva − mínima del día) / (máxima del día − mínima del día), con el ánimo y lo que se corrió el día, entre 0 y 1. Está en `vault/recursos/m-0018/simulacion/variantes-clima.diff`.

### Las otras que se probaron, y por qué no

| Variante | Qué dice | Qué pasa |
|---|---|---|
| **piso** | El aguacero no la baja de la mínima del día | Santo Domingo cuadra en el mes (0.3 °C), pero sus noches de lluvia siguen 1.7 °C frías por hora (la estación, 0.4). Tucson se pasa: julio 1.0 a 1.2 °C alto, porque allá las noches de lluvia sí bajan de la mínima de un día seco. |
| **curva** | Proporción de lo alto que va el día ahora | Santo Domingo, bien. En Tucson, después de una tormenta de tarde, vuelve demasiado rápido (a las 6 horas, −2.1 contra −4.5 medido): julio 1.0 a 1.2 °C alto. |
| **inicio** | Proporción de lo alto que iba cuando empezó | Las mínimas, igual que la propuesta. Pero el aguacero de mañana deja de enfriar el día y sube la máxima de los días de temporal: Tucson monzón 32.2 a 32.7 (medido 31.6); Santo Domingo seca 28.7 a 28.8 (28.6). Rompe una comprobación. |
| **la más alta de las dos** (la propuesta) | Lo de arriba | La mejor en las dos cosas que se miran, la hora y el mes. |

## 5. Cuánto mejora

**Por hora** (simulación 2000–2089 contra la estación, aguaceros aislados, primera hora y a las 3, 6 y 10 horas, pesado por los casos de la estación). Error típico en °C:

| | Hoy | piso | curva | inicio | **Propuesta** |
|---|---|---|---|---|---|
| Santo Domingo, seca | 1.26 | 0.84 | 0.42 | 0.45 | **0.49** |
| Santo Domingo, lluvias | 1.42 | 0.70 | 0.58 | 0.38 | **0.44** |
| Tucson, primavera | 3.23 | 2.04 | 1.78 | 2.34 | **2.02** |
| Tucson, monzón | 2.10 | 1.29 | 2.26 | 2.01 | **1.59** |

Por ejemplo, en lluvias de Santo Domingo, primera hora, aguacero que empieza de 21:00 a 23:00: estación −0.4, hoy −3.1, propuesta −0.8. De 12:00 a 14:00: estación −3.9, hoy −3.2, propuesta −3.2. La tabla completa está en `simulacion/por-hora-simulacion-contra-estacion.txt`.

**Por mes: Santo Domingo, mínima media** (cinco tramos de 150 años, 1900–2649; lo más bajo y lo más alto)

| Mes | Normal | Hoy | Propuesta |
|---|---|---|---|
| ene | 21.2 | 20.6 | 20.9 |
| mar | 21.7 | 21.3 | 21.6 |
| may | 23.5 | 22.7–22.8 | 23.5 |
| jun | 24.2 | 23.5 | 24.1–24.2 |
| jul | 24.2 | 23.7 | 24.3 |
| ago | 24.3 | 23.6–23.7 | 24.3 |
| sep | 24.1 | 23.3 | 23.9–24.0 |
| oct | 23.8 | 22.9 | 23.6 |
| nov | 22.9 | 21.8 | 22.5 |
| dic | 21.9 | 21.3 | 21.6 |
| Lo más lejos | | **1.1** | **0.4** |

La máxima no cambia en ningún mes (a 0.3 °C o menos de la normal, igual que hoy). Los días de temporal, 28.6 y 29.5 °C (medido 28.6 y 29.5), igual que hoy.

**Por mes: Tucson** (cinco tramos de 150 años)

| Mes | Mínima normal | Hoy | Propuesta | Máxima normal | Hoy | Propuesta |
|---|---|---|---|---|---|---|
| abr | 11.8 | 11.7–11.9 | 11.9–12.1 | 28.3 | 28.4–28.7 | 28.4–28.7 |
| may | 16.6 | 16.5–16.7 | 16.6–16.8 | 33.2 | 33.4–33.6 | 33.4–33.6 |
| jun | 21.7 | 21.1–21.4 | 21.4–21.6 | 38.4 | 38.2–38.4 | 38.2–38.4 |
| jul | 24.6 | 24.1–24.2 | **25.2–25.3** | 37.9 | 38.4–38.6 | 38.4–38.6 |
| ago | 24.0 | 22.8–23.1 | **23.9–24.2** | 37.0 | 37.1–37.3 | 37.1–37.4 |
| sep | 21.3 | 20.4–20.5 | **21.1–21.3** | 35.1 | 35.3–35.5 | 35.3–35.5 |
| Lo más lejos | | 1.2 | 0.7 | | 0.7 | 0.7 |

Los días de temporal: primavera 21.5 a 22.2 °C (medido 22.2; hoy 21.4 a 22.1), monzón 31.5 a 32.0 (medido 31.6; hoy 31.4 a 31.9). No hace falta volver a ajustar lo que baja la máxima el ánimo de temporal.

### El día seco del corte (aparte, chico)

El corte de hoy se midió contra "sin lluvia ese día"; las mínimas y máximas, contra el día seco de D-0028 (tampoco el anterior). Medido contra D-0028, el corte sale más hondo: 0.1 °C en Santo Domingo y 0.5 a 0.6 °C en el monzón de Tucson (−8.3 en vez de −7.7 en la primera hora). `perfil.py` lo escribe en la forma de la configuración. Se probó junto con la propuesta: julio de Tucson mejora una décima o dos (mínima 25.0 a 25.2, máxima 38.3 a 38.5), y la máxima de temporal del monzón baja a 31.2 a 31.7. Ayuda poco. Por coherencia con D-0028 conviene hacerlo cuando se toque el corte, pero no arregla nada solo; es para decidir.

## Lo que queda

**Julio de Tucson sale caliente de día y de noche** (máxima 0.5 a 0.7 °C alta, mínima 0.6 a 0.7 alta con la propuesta). En la estación, un día de julio con lluvia se aparta del seco más que en la simulación. Hay dos sospechas, las dos sin verificar:

1. **Las tormentas de cerca enfrían aquí aunque no llueva.** El aire frío que baja de una tormenta corre kilómetros. En la simulación, los aguaceros que no llegan no tocan la temperatura. Lo apoyan las noches de Tucson que ya vienen 2 °C frescas antes de un aguacero "aislado".
2. **Las noches después de una tormenta de tarde bajan de la mínima de un día seco** más de lo que el corte deja.

Se mide en la estación con lo que ya hay: la temperatura de los días sin lluvia aquí pero con tormenta a la vista (`vc`, `ltg`), contra los secos sin nada. Si sale, sería un número más por época ("cuánto enfría una tormenta de cerca"), no esta regla. Recomendación: medirlo antes de tocar los números de julio.

## Archivos

| Archivo | Qué |
|---|---|
| `vault/recursos/m-0018/caida_por_hora.py` | La caída por hora de inicio en la estación, sin bibliotecas aparte. `python3 -I caida_por_hora.py <santo-domingo\|tucson> <metar.csv.gz> <salida.csv>` |
| `vault/recursos/m-0018/caida_santo_domingo.csv`, `caida_tucson.csv` | La salida: por base de día seco, época, todos o aislados, hora de inicio (`hNN`) o grupo de 3 horas, y k de −3 a +18. Anomalía, casos y la altura de esa hora sobre la mínima del día seco. |
| `vault/recursos/m-0018/resumir.py` | Junta horas de inicio en grupos (las tablas de arriba). Con `fraccion`, da la parte de la altura que se pierde (se probó como regla y no sirvió; ver abajo). |
| `vault/recursos/m-0018/perfil.py` | El corte en la forma de la configuración, con cualquiera de las dos bases. Con la vieja, da lo que la configuración ya trae. |
| `vault/recursos/m-0018/simulacion/variantes-clima.diff` | Las variantes, en una copia de `clima/clima.go`; la variable `GWD_CORTE` escoge cuál. |
| `vault/recursos/m-0018/simulacion/porhora.go` | `cmd/porhora`: la misma cuenta de la estación, en la simulación. |
| `vault/recursos/m-0018/simulacion/correr.sh` | Lo repite todo en una carpeta temporal (unos 2 minutos) y vuelve a escribir las dos tablas. Probado: da lo mismo. |
| `vault/recursos/m-0018/simulacion/minimas-y-maximas.txt` | Mínima y máxima por mes y máxima de temporal, con cada variante, en los cinco tramos. |
| `vault/recursos/m-0018/simulacion/por-hora-simulacion-contra-estacion.txt`, `ph-*.txt` | La caída por hora, simulación contra estación, y la salida cruda de `porhora`. |

**Una variante más que no sirvió.** Que el corte sea una parte de la altura sobre la mínima, con esa parte medida en la estación (en la tarde, 0.35 en la seca de Santo Domingo, 0.5 en lluvias y 0.8 en el monzón). En la estación esa parte casi no baja en 10 horas. Aplicada así, un aguacero de madrugada enfría el día siguiente hasta 13 °C en Tucson (la estación, unos 6). No se siguió.

## Sin verificar

- Que lo que enfría las noches de Tucson antes de un aguacero aislado sea el aire de las tormentas de cerca.
- Cuánto del frío que deja un aguacero de mañana es del aguacero y cuánto de que esos días son de temporal.
- La hora local fija UTC−7 de Tucson, heredada de m-0014.
