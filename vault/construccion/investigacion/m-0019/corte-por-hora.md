---
tipo: investigacion
encargo: m-0019
fecha: 2026-12-09
trajo: agente hijo de chief-of-staff (Claude Opus)
sesion: chief-of-staff
estado: terminado, falta revisión
---

# m-0019 — El corte del aguacero, por hora

Responde el [[m-0019-el-corte-del-aguacero-por-hora|encargo m-0019]], con [[d-0030-numero-curva-o-variante|D-0030]] y lo medido en [[enfriamiento-por-hora|m-0018]]. Lo que se dice del código es cierto en la rama del agente (`worktree-agent-ab7d1ce16b3127b9a`), 2026-12-09.

## En corto

1. **Cómo quedó la regla en el código.** Cada época trae 24 números, uno por hora en punto, `temperatura.aguacero_por_hora`: qué parte del corte (`temperatura.aguacero`) le toca a un aguacero **según la hora en que empieza**. Entre dos horas se va en línea recta, como el viento. El código no sabe nada más: ni de noche ni de tarde. Si falta el campo, vale 1 a toda hora.
2. **Con la curva en 1 da lo mismo que antes, bit por bit**, en los tres mundos (las huellas no cambiaron en el primer commit, y hay una prueba que lo vigila).
3. **No hizo falta una segunda curva para la recuperación.** En el monzón de Tucson, el escalón de un aguacero de noche (curva en 0.3 a 0.4) vuelve más o menos como en la estación con el mismo perfil de siempre (abajo). No hace falta nada más que curvas por hora.
4. **Cuánto se acerca** (cinco tramos de 150 años, 1900–2649):
   - Tucson, mínimas de abril a septiembre: a **0.4 °C** o menos de la normal (con la fórmula de m-0018, 0.7; antes, 1.2). Julio queda +0.3 a +0.4 (con la fórmula, +0.6 a +0.7).
   - Santo Domingo, mínimas: a **0.5 °C** o menos (fórmula, 0.4; antes, 1.1). **Peor que la fórmula por 0.1 °C**, en noviembre (22.4–22.5 contra 22.9; la fórmula, 22.5) y por una décima en marzo y junio.
   - Máximas: no cambian (Santo Domingo a 0.3 o menos; Tucson a 0.7, julio alto como antes).
   - Máxima de los días de temporal: igual que antes, salvo Santo Domingo en lluvias, que subía 0.1 a 0.2; se volvió a ajustar el número de siempre (abajo).
   - Por hora, contra la estación: mejor que la fórmula en Santo Domingo y en el monzón; peor en la primavera de Tucson, que tiene muy pocos casos.
5. **Un número cambió además de la curva:** en Santo Domingo, lo que el ánimo de temporal baja la máxima en lluvias pasó de −1.8 a **−1.9**. Es el mismo ajuste de m-0009 y m-0016 (ese número se mueve hasta que la máxima de los días de temporal da la medida): con la curva, los aguaceros de noche y de madrugada ya no enfrían el día siguiente, y la máxima de temporal en lluvias subió a 29.6–29.7 (medido 29.5). Con −1.9 queda en 29.5–29.6.

## 1. Cómo sale la curva

`demos/demo-01/sim/config/corte_por_hora.py`, que usan los dos guiones de la configuración:

- **Los datos:** `vault/recursos/m-0018/caida_<lugar>.csv`, la salida de m-0018. Aguaceros aislados (sin lluvia en las 12 horas antes), contra el día seco de D-0028, por la hora en que empiezan y por k, las horas después.
- **Para cada hora de inicio h:** se juntan los aguaceros que empiezan a h−1, h y h+1 (una hora sola tiene pocos casos) y se busca el número que, multiplicado por el corte de la configuración, más se parece a lo medido en k = 1, 2, 3, 4 y 6 (mínimos cuadrados, pesando por casos).
- **Por qué no solo la primera hora:** se probó (variante `k1`, abajo). Un aguacero de mañana enfría poco al caer, pero el día que sube después queda frío; con solo la primera hora ese frío se pierde, y la máxima de los días de temporal sube (Santo Domingo, lluvias, 29.7 a 29.8; monzón de Tucson, 31.9 a 32.3; medido 29.5 y 31.6).
- **Se divide por lo mismo medido en la ventana del corte** (de 9 a 17 en Santo Domingo, de 11 a 20 en Tucson: con esos aguaceros se midió `temperatura.aguacero`). Así, en esa ventana el ajuste (agrupado y pesado por casos) vale 1 y el corte de la configuración sigue diciendo casi lo mismo; el promedio simple de los valores en la ventana es ~0.96 en Santo Domingo, ~1.05 en el monzón de Tucson y ~0.91 en su invierno (aclaración de la revisión, 2026-12-09).
- **Lo negativo vale 0.** De noche en Santo Domingo, y de noche en el invierno de Tucson, la temperatura tras un aguacero no baja: sube unas décimas (noches nubladas).
- **La primavera de Tucson lleva la curva del monzón.** Tiene de 1 a 11 aguaceros aislados por hora de inicio; su curva sola sale con saltos de 0 a 1.8 de una hora a la siguiente.

### Las curvas

Hora de inicio, de 0:00 a 23:00.

| Hora | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| SD seca | 0 | 0 | 0 | 0 | 0 | 0 | .09 | .31 | .50 | .73 | .95 | 1.11 | 1.13 | 1.13 | 1.03 | .94 | .84 | .77 | .63 | .47 | .26 | .08 | 0 | 0 |
| SD lluvias | 0 | 0 | 0 | 0 | 0 | .13 | .24 | .43 | .65 | .72 | .91 | 1.09 | 1.15 | 1.15 | 1.05 | .96 | .84 | .75 | .63 | .47 | .29 | .18 | .08 | .02 |
| Tucson monzón (y primavera) | .36 | .34 | .32 | .36 | .41 | .52 | .63 | .86 | .99 | 1.08 | 1.05 | 1.13 | 1.34 | 1.31 | 1.23 | 1.14 | 1.06 | .97 | .86 | .75 | .67 | .56 | .47 | .41 |
| Tucson invierno | 0 | 0 | 0 | 0 | 0 | 0 | .03 | .43 | .73 | .90 | 1.13 | 1.33 | 1.53 | 1.45 | 1.34 | 1.02 | .88 | .70 | .51 | .36 | 0 | 0 | 0 | 0 |

Cómo se lee: en Santo Domingo, un aguacero de mediodía corta un poco más que el corte de la configuración y uno de las 19:00 corta la mitad; de 22:00 a 4:00, nada. En el monzón de Tucson, de noche corta un tercio: el escalón de 1.5 a 2 °C de m-0018.

## 2. La recuperación: no hizo falta otra curva

m-0018 vio que en Tucson el escalón de la noche vuelve en 3 o 4 horas y el corte de la tarde dura la noche. Con la curva, el aguacero de noche corta el mismo perfil, más chico. Simulación contra estación, monzón, aguaceros que empiezan de 21:00 a 23:00 (k = +1, +3, +6, +10): estación −4.1, −3.1, −1.7, −2.0; simulación −3.1, −3.2, −2.1, −1.2. Al atardecer (18–20): estación −6.7, −5.1, −2.6, −1.0; simulación −5.0, −5.2, −3.3, −1.8. Se queda corto al caer y vuelve algo más despacio, pero la diferencia no pasa de 1.7 °C en una hora y no se ve en la mínima del mes. Una curva de cuánto dura el corte según la hora sería otro dato por hora, y no se puso: no hacía falta.

## 3. Las variantes que se probaron

En una copia de la simulación (fuera del repositorio; `vault/recursos/m-0019/variantes-clima.diff`):

| Variante | Qué dice |
|---|---|
| `actual` | Como antes de m-0019: el mismo corte a cualquier hora. |
| `formula` | La propuesta de m-0018: el corte por lo alto que va el día, a la hora de inicio o a la de ahora, la más alta. |
| `k1` | La curva por hora de inicio, ajustada solo a la primera hora. |
| `k16` | La curva por hora de inicio, ajustada a k = 1 a 6. **La que quedó.** |
| `k1mayor`, `k16mayor` | Las mismas curvas, a la hora de inicio o a la de ahora, la más alta (como la fórmula, pero con datos). |
| `final` | `k16` con el temporal de lluvias de Santo Domingo en −1.9. Es lo que está en el repositorio. |

**Lo más lejos de la normal en el mes** (cinco tramos), y la máxima de los días de temporal:

| | actual | formula | k1 | k16 | k1mayor | k16mayor | **final** |
|---|---|---|---|---|---|---|---|
| SD mínima | 1.1 | 0.4 | 0.4 | 0.5 | 0.5 | 0.5 | **0.5** |
| SD máxima | 0.3 | 0.3 | 0.2 | 0.3 | 0.3 | 0.3 | **0.3** |
| Tucson mínima (abr–sep) | 1.2 | 0.7 | 0.5 | 0.4 | 0.4 | 0.5 | **0.4** |
| Tucson máxima (abr–sep) | 0.7 | 0.7 | 0.8 | 0.7 | 0.7 | 0.7 | **0.7** |
| SD temporal seca (28.6) | 28.6 | 28.6 | 28.7 | 28.6–28.7 | 28.5–28.6 | 28.5–28.6 | **28.6–28.7** |
| SD temporal lluvias (29.5) | 29.5 | 29.5 | 29.7–29.8 | 29.6–29.7 | 29.4 | 29.4–29.5 | **29.5–29.6** |
| Tucson temporal primavera (22.2) | 21.4–22.1 | 21.5–22.2 | 21.7–22.4 | 21.4–22.1 | 21.3–22.0 | 21.2–21.9 | **21.4–22.1** |
| Tucson temporal monzón (31.6) | 31.4–31.9 | 31.5–32.0 | 31.9–32.3 | 31.5–32.0 | 31.3–31.8 | 31.2–31.7 | **31.5–32.0** |

**Error típico por hora contra la estación** (2000–2089, aguaceros aislados, k = 1, 3, 6 y 10, pesado por los casos de la estación; °C):

| | actual | formula | k1 | k16 | k1mayor | k16mayor | **final** |
|---|---|---|---|---|---|---|---|
| SD seca | 1.26 | 0.49 | 0.39 | 0.43 | 0.49 | 0.59 | **0.43** |
| SD lluvias | 1.42 | 0.44 | 0.34 | 0.39 | 0.49 | 0.60 | **0.40** |
| Tucson primavera | 3.23 | 2.02 | 2.42 | 2.41 | 2.26 | 2.48 | **2.41** |
| Tucson monzón | 2.10 | 1.59 | 1.47 | 1.27 | 1.16 | 1.23 | **1.27** |

Por qué `k16` y no otra:

- **Contra `k1`:** `k1` es un poco mejor por hora en Santo Domingo, pero sube la máxima de los días de temporal (lluvias 0.2 a 0.3, monzón 0.4) y la de julio de Tucson.
- **Contra las `mayor`:** "la más alta de dos horas" es una suposición en el código, justo lo que D-0030 pide no meter. Y no gana: en el mes da lo mismo o peor, y por hora es peor en Santo Domingo.
- **Contra la fórmula:** mejor en Tucson (mínimas 0.4 contra 0.7; monzón por hora 1.27 contra 1.59) y en Santo Domingo por hora; peor por 0.1 °C en la mínima del mes de Santo Domingo; peor por hora en la primavera de Tucson, donde la estación tiene de 4 a 30 casos por grupo.

## 4. El mes, con lo que quedó

**Santo Domingo, mínima media** (normal; antes; fórmula; ahora)

| Mes | Normal | Antes | Fórmula | Ahora |
|---|---|---|---|---|
| ene | 21.2 | 20.6 | 20.9 | 20.9 |
| feb | 21.2 | 20.6 | 20.9 | 20.9 |
| mar | 21.7 | 21.3 | 21.6 | 21.5–21.6 |
| abr | 22.5 | 22.1 | 22.3–22.4 | 22.3–22.4 |
| may | 23.5 | 22.7–22.8 | 23.5 | 23.5 |
| jun | 24.2 | 23.5 | 24.1–24.2 | 24.1 |
| jul | 24.2 | 23.7 | 24.3 | 24.3 |
| ago | 24.3 | 23.6–23.7 | 24.3 | 24.3 |
| sep | 24.1 | 23.3 | 23.9–24.0 | 23.9–24.0 |
| oct | 23.8 | 22.9 | 23.6 | 23.6 |
| nov | 22.9 | 21.8 | 22.5 | 22.4–22.5 |
| dic | 21.9 | 21.3 | 21.6 | 21.6 |
| Lo más lejos | | 1.1 | 0.4 | 0.5 |

La máxima, mes por mes, a 0.3 °C o menos de la normal, como antes (`vault/recursos/m-0019/minimas-y-maximas.txt`).

**Tucson**

| Mes | Mínima normal | Antes | Fórmula | Ahora | Máxima normal | Antes | Ahora |
|---|---|---|---|---|---|---|---|
| abr | 11.8 | 11.7–11.9 | 11.9–12.1 | 11.8–12.0 | 28.3 | 28.4–28.7 | 28.4–28.7 |
| may | 16.6 | 16.5–16.7 | 16.6–16.8 | 16.6–16.8 | 33.2 | 33.4–33.6 | 33.4–33.6 |
| jun | 21.7 | 21.1–21.4 | 21.4–21.6 | 21.3–21.5 | 38.4 | 38.2–38.4 | 38.2–38.4 |
| jul | 24.6 | 24.1–24.2 | 25.2–25.3 | 24.9–25.0 | 37.9 | 38.4–38.6 | 38.4–38.6 |
| ago | 24.0 | 22.8–23.1 | 23.9–24.2 | 23.6–23.9 | 37.0 | 37.1–37.3 | 37.1–37.3 |
| sep | 21.3 | 20.4–20.5 | 21.1–21.3 | 20.9–21.1 | 35.1 | 35.3–35.5 | 35.3–35.5 |
| Lo más lejos | | 1.2 | 0.7 | 0.4 | | 0.7 | 0.7 |

Julio sigue alto de día (0.5 a 0.7, como antes, fuera de este encargo); de noche queda +0.3 a +0.4, menos que con la fórmula.

## 5. Las huellas

| | Antes (m-0016) | Con la curva en 1 (commit 1) | Con las curvas medidas |
|---|---|---|---|
| Santo Domingo, 2026 cada 10 min | `8fc93869…ce997` | igual | `61a2176d61abf3f546a65a957128b327ef5c3f01e83ba8eec910c13839c8643a` |
| Tucson | `9a72caa8…2f59f0` | igual | `fe1228b04a97556505b057f48216714ea59cb094ffe5d7c56c9146eaf48a475e` |
| Mundo inventado | `735480056e82…d717d` | igual | igual (no trae la curva) |
| Prueba, enero 2026 | `f34a92fa…c6dd` | igual | `735e3dba55ee8b17635f335ced694c23ac3a485187e9cea727d24e9d1ea9c713` |
| Prueba, agosto 2026 | `9b8c416b…703a` | igual | `b1c4423755a4967465856358bc043fbdddd7714347584db8f17319c7e06d7037` |

Iguales en darwin/arm64 y darwin/amd64. La cuenta nueva (`parteDelCorte`) envuelve sus productos en `float64(...)`.

## Archivos

| Archivo | Qué |
|---|---|
| `demos/demo-01/sim/config/corte_por_hora.py` | Saca la curva de `caida_*.csv` de m-0018. |
| `demos/demo-01/sim/clima/corte_test.go` | Con 1 da lo mismo que sin la curva (los tres mundos); el corte sale de la hora de inicio; saltar es llegar. |
| `vault/recursos/m-0019/correr.sh` | Repite `actual`, `formula` y `final` en una copia temporal y vuelve a escribir las dos tablas. Probado: da lo mismo. |
| `vault/recursos/m-0019/variantes-clima.diff` | Las variantes (`GWD_MODO`), sobre `clima/clima.go`. |
| `vault/recursos/m-0019/minimas-y-maximas.txt`, `por-hora-simulacion-contra-estacion.txt` | `actual`, `formula` y `final`. |
| `vault/recursos/m-0019/minimas-y-maximas-variantes.txt`, `por-hora-variantes.txt` | Las seis variantes y `final`. Para sacar `k1`, se cambia `K = [1]` en `corte_por_hora.py`. |

## Sin verificar

- Que el frío del día después de un aguacero de mañana sea del aguacero y no de que esos días son de temporal (lo mismo que en m-0018). La curva se lleva una parte (ajusta hasta k = 6) y el ajuste del temporal en lluvias se lleva otra.
- Que la primavera de Tucson se parezca al monzón por hora. No hay casos para decirlo.

## Aclaraciones de la revisión (2026-12-09)

- Las máximas se mueven ±0.1 °C en algunos meses (Santo Domingo junio y agosto) sin cambiar la distancia máxima a la normal (0.3). La máxima de temporal del invierno de Tucson baja 0.2 (16.0–16.5 → 15.8–16.3); el invierno está fuera del Demo 2.
- Ninguna prueba de comportamiento comprueba la interpolación entre horas ni el paso de 23 a 0; hoy solo lo cuidan las huellas fijas.

