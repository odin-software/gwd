---
tipo: investigacion
encargo: m-0010
fecha: 2026-12-08
trajo: agente hijo de chief-of-staff (Claude Opus)
sesion: chief-of-staff
estado: terminado
---

# m-0010 — Por qué julio a septiembre salen secos

Responde el [[m-0010-por-que-julio-a-septiembre-salen-secos|encargo m-0010]]. La simulación da en julio, agosto y septiembre el 78, 73 y 74 % de la normal, y los meses que se usaron para ajustar los picos (mayo, junio, octubre, noviembre) dan entre 92 y 105 % ([[cuatro-ajustes|Los cuatro ajustes]], sección 2). Aquí se mira con los datos ya bajados si es que (1) la lluvia de julio a septiembre deja más agua en el aeropuerto, o (2) es la diferencia entre la estación de la ciudad (de donde salen las normales) y la del aeropuerto (de donde sale todo lo demás).

Todo es hora local (UTC−4). "Aeropuerto" es Las Américas (MDSD, OMM 78485); "ciudad" es Santo Domingo (OMM 78486), la de las normales 1991–2020 ([[clima-de-santo-domingo|El clima de Santo Domingo]]). "Los meses que cuadran" son mayo, junio, octubre y noviembre: casi todas las comparaciones son julio a septiembre contra ellos, porque los picos se ajustaron para que esos den su normal.

Script y CSV: `vault/recursos/clima-santo-domingo/julio-septiembre/`. Se vuelve a sacar todo con, desde la raíz del repositorio:

```
python -I vault/recursos/clima-santo-domingo/julio-septiembre/julio_septiembre.py \
  vault/recursos/clima-santo-domingo/julio-septiembre/imerg_dia_ciudad_a_aeropuerto_2011_2024.csv.gz
```

(Python 3.14, pandas 3.1.2, numpy.) Dos ayudantes: `extraer_ww_ciudad.py` saca el tiempo presente de los SYNOP de la ciudad de los crudos del ISD (ya guardado en `ww_ciudad_78486.csv.gz`); `bajar_imerg_aeropuerto.py` baja las celdas de satélite de la ciudad al aeropuerto (pide cuenta de NASA Earthdata; lo bajado está en `imerg_dia_ciudad_a_aeropuerto_2011_2024.csv.gz`, y sin ese argumento el script se salta esa columna).

## En corto

- **Es la primera: en julio a septiembre la lluvia deja más agua en el aeropuerto.** Una hora de lluvia deja **1.23 veces** lo que en los meses que cuadran (intervalo del 90 %: 1.04 a 1.45); un aguacero, **1.33 veces** (1.06 a 1.64). Y en agosto y septiembre llueve algo más de lo que dan sus ánimos (1.08 veces las horas).
- **No es la estación.** En los mismos días, el aeropuerto recoge en julio a septiembre la misma parte de lo que recoge la ciudad que en los meses que cuadran: **1.02 veces** (0.80 a 1.27). La frecuencia con que llueve en una y otra a la misma hora dice lo mismo (1.02).
- **Cuánto explica cada cosa:** a la simulación le falta en julio a septiembre multiplicar por **1.33** en promedio. El agua por hora (1.23) por las horas de más (1.08) da **1.33**. La estación, nada que se distinga de cero. **Las cuentas cierran sin que sobre nada, pero con intervalos anchos**: el reparto es "casi todo el agua por aguacero, un poco las horas de más".
- **El número por mes**, si `master` y Kendry deciden dárselo a la regla 2: que un aguacero de julio a septiembre deje **unos 1.3 veces** el agua del mismo aguacero en los otros meses. Mes por mes, lo que le falta a la simulación: **julio 1.28, agosto 1.37, septiembre 1.34**. Los datos no alcanzan para distinguir un mes de otro; recomiendo **un solo 1.3 para los tres**.
- **Dónde está el agua de más:** en los días de temporal. En julio a septiembre un día de temporal llueve **8.0 horas** con **24 %** de sus aguaceros llegando a fuerte, contra 5.4–7.6 horas y 15–16 % en los meses que cuadran. Los días cargados apenas cambian.
- **Ojo con las tormentas tropicales**, que el demo deja fuera: los días de 75 mm o más (casi todos con nombre: Isaías, Fred, Fiona, Franklin, María) traen el 22 % del agua de julio a septiembre en el aeropuerto, contra 10–17 % en los otros grupos. Sin esos días el factor baja a **1.19** (1.02 a 1.39), y sigue ahí.

**Veredicto:** el hueco de julio a septiembre es de la regla, no de la estación: allí cada aguacero deja más agua, sobre todo los de los días de temporal. **Confianza media-alta** en el sentido (la estación queda descartada con dos medidas que coinciden y el factor medido coincide con el que le falta a la simulación), **media** en el tamaño (1.3, con intervalo de 1.05 a 1.45 por hora y de 1.06 a 1.64 por aguacero).

## Los datos y cuánto cubren

| Qué | De dónde | Años | Cobertura |
|---|---|---|---|
| Si llueve, cuánto dura, qué tan fuerte (aeropuerto) | METAR de MDSD (m-0002), episodios y ánimos (m-0003) | 2005–2025 | 553–639 días por mes, casi completos |
| Agua medida en el aeropuerto | Total de 24 h de los SYNOP de 78485 (8:00 a 8:00), calidad 1 | 2013–2025 | 79–147 días por mes (20–36 % de los días; ver abajo) |
| Agua medida en la ciudad | Total de 24 h de los SYNOP de 78486, calidad 1 | 2005–2025 | ~140 días al año |
| Días con total en las dos | lo anterior, el mismo día | 2005–2025 | 43–105 días por mes; 237 en julio a septiembre |
| Si llueve en la ciudad | Tiempo presente (ww) de los SYNOP de 78486, cada 3 h | 2005–2025 | 3 500–4 200 horas pareadas por mes |
| Satélite | IMERG V07B diario, celdas de 0.1° | 2001–2024 (bloque de m-0002); 2011–2024 hasta la celda del aeropuerto (bajado aquí) | completo, sin fallas |

**El aeropuerto no da el total de 24 h todos los días, y lo da más los días que llueve** (`t3_cobertura_totales_aeropuerto.csv`): de los días con lluvia en los METAR, lo trae el 49–70 %; de los secos, el 5–15 %. Por eso no se suman los totales para hacer un mes: se mide **cuánta agua deja una hora de lluvia** (total del SYNOP entre horas de lluvia de los METAR de esas mismas 24 h) y se multiplica por las horas, que sí están completas. Los días con total no son más lluviosos que los sin total del mismo mes (2.0–3.8 h de lluvia contra 1.7–3.9; misma tabla), así que el promedio por hora no parece sesgado. Septiembre es el mes con menos cobertura de días lluviosos (49 %).

Los totales de calidad 2 se dejaron fuera: son códigos mal leídos (999.x, que en el SYNOP son trazas o décimas; y 848.8 repetido). Los de calidad 1 tienen máximo 152.6 mm (aeropuerto, 31 de julio de 2020, Isaías).

## 1. ¿Cada aguacero de julio a septiembre deja más agua?

### Cuántos, cuánto duran, hasta dónde llegan (aeropuerto, METAR 2005–2025)

`t1_aguaceros_por_mes.csv`. Aguacero = episodio de lluvia seguido de la estación (m-0002); "fuerte" = llega a `+RA` en algún parte.

| Mes | Días de temporal | Días cargados | Aguaceros por día | Duración media | Llegan a moderada | Llegan a fuerte | Horas de lluvia al mes |
|---|---|---|---|---|---|---|---|
| Ene | 9 % | 24 % | 0.40 | 1.5 h | 21 % | 6 % | 22 |
| Feb | 10 % | 26 % | 0.49 | 1.5 h | 22 % | 7 % | 23 |
| Mar | 9 % | 21 % | 0.37 | 1.7 h | 19 % | 6 % | 21 |
| Abr | 11 % | 29 % | 0.50 | 1.9 h | 23 % | 11 % | 32 |
| **May** | 16 % | 28 % | 0.61 | 2.1 h | 23 % | 9 % | 44 |
| **Jun** | 11 % | 28 % | 0.59 | 1.9 h | 27 % | 9 % | 38 |
| Jul | 7 % | 45 % | 0.59 | 1.9 h | 29 % | **16 %** | 39 |
| Ago | 10 % | 46 % | 0.70 | 2.1 h | 30 % | 12 % | 52 |
| Sep | 10 % | 49 % | 0.64 | 2.3 h | 30 % | **17 %** | 48 |
| **Oct** | 13 % | 50 % | 0.76 | 2.2 h | 34 % | 13 % | 57 |
| **Nov** | 12 % | 42 % | 0.75 | 2.0 h | 30 % | 12 % | 50 |
| Dic | 8 % | 34 % | 0.48 | 1.5 h | 28 % | 5 % | 27 |

En número y duración, julio a septiembre no se apartan de los meses que cuadran: hay los mismos aguaceros por día o menos. **Lo que cambia es la fuerza**: julio y septiembre tienen la parte más alta del año de aguaceros que llegan a fuerte (16–17 %, contra 9–13 %).

### Por ánimo

`t2b_aguaceros_por_animo_y_grupo.csv` (mes por mes en `t2_aguaceros_por_animo_y_mes.csv`; los grupos juntan meses porque julio tiene solo 39 días de temporal en 21 años).

| Ánimo | Meses | Días | Aguaceros por día | Duración media | Llegan a fuerte | Horas de lluvia por día |
|---|---|---|---|---|---|---|
| Tranquilo | may–jun | 657 | 0.28 | 1.2 h | 3 % | 0.41 |
| | **jul–sep** | 762 | 0.18 | 1.2 h | 1 % | 0.27 |
| | oct–nov | 481 | 0.21 | 1.2 h | 4 % | 0.31 |
| Cargado | may–jun | 317 | 0.80 | 1.5 h | 9 % | 1.38 |
| | **jul–sep** | 804 | 0.85 | 1.5 h | 13 % | 1.45 |
| | oct–nov | 532 | 0.89 | 1.5 h | 12 % | 1.49 |
| De temporal | may–jun | 151 | 1.58 | 3.1 h | 15 % | 5.36 |
| | **jul–sep** | 152 | 1.93 | **3.8 h** | **24 %** | **8.03** |
| | oct–nov | 145 | 2.07 | 3.5 h | 16 % | 7.57 |

Los días cargados son iguales en todos los meses de lluvia; los tranquilos de julio a septiembre llueven menos. **Los de temporal de julio a septiembre son los más largos y los más fuertes del año**: duran 3.8 horas y uno de cada cuatro llega a fuerte.

Si cada ánimo lloviera las mismas horas todo el año, julio daría 1.02, agosto 1.16 y septiembre 1.06 veces lo que dan los meses que cuadran por sus ánimos (`horas_sobre_animos_rel` en `t7`): **en promedio, 1.08 veces más horas de lluvia de las que dan sus ánimos**, casi todo en agosto y septiembre y casi todo en los días de temporal.

### Cuánta agua deja (aeropuerto, SYNOP 2013–2025)

`t4_agua_por_aguacero_por_mes.csv` y `t4b_…_por_grupo.csv`. Intervalos del 90 % por remuestreo de días.

| Mes | Días con total y lluvia | mm por hora de lluvia | (intervalo) | mm por aguacero | (intervalo) | Mediana del día con lluvia |
|---|---|---|---|---|---|---|
| May | 92 | 3.4 | 2.7–4.1 | 5.5 | 4.0–7.3 | 3.2 mm |
| Jun | 74 | 2.9 | 2.3–3.6 | 4.8 | 3.5–6.3 | 2.9 mm |
| **Jul** | 84 | **4.1** | 3.0–5.2 | **7.1** | 5.2–9.4 | 4.0 mm |
| **Ago** | 96 | **3.7** | 3.0–4.5 | **7.0** | 5.1–9.4 | 5.2 mm |
| **Sep** | 78 | **3.6** | 2.9–4.4 | **8.0** | 5.9–10.6 | 6.0 mm |
| Oct | 112 | 3.5 | 2.8–4.3 | 6.8 | 5.1–8.6 | 5.0 mm |
| Nov | 100 | 2.6 | 2.1–3.1 | 4.9 | 4.0–5.9 | 4.3 mm |
| Seca (dic–abr) | 337 | 2.9 | 2.4–3.3 | 4.1 | 3.4–4.8 | 2.4 mm |

Julio a septiembre contra los cuatro meses que cuadran juntos (`t8_jas_contra_meses_que_cuadran.csv`):

| Medida | Julio a septiembre ÷ meses que cuadran | Intervalo del 90 % |
|---|---|---|
| mm por hora de lluvia | **1.23** | 1.04–1.45 |
| mm por aguacero | **1.33** | 1.06–1.64 |
| mm por hora, sin los días de 75 mm o más | 1.19 | 1.02–1.39 |
| mm por aguacero, sin los días de 75 mm o más | 1.19 | 1.01–1.41 |

**Por ánimo** (`t4c_…_por_animo.csv`): el agua de más está en los días de temporal. Un día de temporal de julio a septiembre deja 3.8 mm por hora de lluvia, contra 2.7 en mayo–junio y en octubre–noviembre; los cargados no se distinguen (3.8 contra 4.2 y 3.4). Los tranquilos tienen tan pocos días con lluvia y total (29–54) que no dicen nada.

Una prueba que no usa el total de 24 h: la normal de la ciudad dividida entre las horas de lluvia del aeropuerto pide en julio a septiembre **1.20 veces** el agua por hora de los meses que cuadran (`normal_por_hora_rel` en `t7`). Es casi lo que mide el SYNOP (1.23). Las dos medidas son independientes y dicen lo mismo.

## 2. ¿O es la diferencia entre las dos estaciones?

No hay totales mensuales completos del aeropuerto: GHCN no tiene la estación 78485 (solo 78486 y una San Isidro de 1965–1966), y la ciudad misma, desde 2005, tiene en GHCN-Monthly solo 5 a 13 meses por cada mes del año. Así que se comparan las dos estaciones **los mismos días**, que es lo que se necesita: si el aeropuerto fuera más seco solo en julio a septiembre, se vería ahí.

`t6_aeropuerto_contra_ciudad.csv` y `t6b_…_por_grupo.csv`:

| Mes | Días con total en las dos | Aeropuerto ÷ ciudad, agua | Horas con lluvia, ciudad | Horas con lluvia, aeropuerto | Aeropuerto ÷ ciudad, horas | Satélite, 10 km al este ÷ ciudad | Satélite, aeropuerto ÷ ciudad |
|---|---|---|---|---|---|---|---|
| May | 94 | 0.99 | 6.7 % | 5.4 % | 0.81 | 1.00 | 1.00 |
| Jun | 75 | 0.75 | 6.1 % | 4.2 % | 0.68 | 1.00 | 0.93 |
| **Jul** | 79 | 0.76 | 5.5 % | 4.1 % | 0.76 | 0.99 | 0.93 |
| **Ago** | 89 | 0.95 | 7.3 % | 5.8 % | 0.80 | 1.00 | 0.98 |
| **Sep** | 69 | 1.08 | 6.5 % | 5.9 % | 0.90 | 1.02 | 1.01 |
| Oct | 105 | 0.93 | 6.5 % | 5.9 % | 0.91 | 1.02 | 1.03 |
| Nov | 92 | 0.93 | 7.4 % | 5.9 % | 0.80 | 0.99 | 1.01 |
| Seca (dic–abr) | 294 | 0.78 | | | 0.73 | | |

| Grupo | Aeropuerto ÷ ciudad, agua (intervalo del 90 %) | Aeropuerto ÷ ciudad, horas con lluvia |
|---|---|---|
| may–jun | 0.87 (0.71–1.08) | 0.75 |
| **jul–sep** | **0.92** (0.76–1.12) | **0.82** |
| oct–nov | 0.93 (0.79–1.08) | 0.85 |
| seca | 0.78 (0.62–0.98) | 0.73 |

**El aeropuerto es algo más seco que la ciudad todo el año** (llueve en el 75–85 % de las horas en que llueve en la ciudad, y en los días que las dos miden recoge el 87–93 % en lluvias), **pero no más en julio a septiembre**: allí la diferencia es igual o menor que en los meses que cuadran. Julio a septiembre ÷ meses que cuadran: **1.02 en agua (0.80–1.27) y 1.02 en horas con lluvia**. El satélite tampoco: la celda del aeropuerto da en julio a septiembre 0.97 de la de la ciudad, y en los meses que cuadran 0.99 (julio 0.93, como junio). IMERG suaviza a 10 km y está calibrado con pluviómetros a escala de 1°, así que solo dice que no hay un gradiente grande, no que no haya uno de estación.

**Lo que sí es de la estación, y no explica el hueco**: el aeropuerto es más seco en la seca (0.73–0.78) que en lluvias (0.82–0.93). Eso lo absorben los picos ajustados, porque son iguales todo el año y la simulación ya cuadra la seca.

Una tercera medida, más débil: el total del aeropuerto estimado (horas de lluvia de 2013–2025 por agua por hora del mes; `t5_total_mensual_aeropuerto_estimado.csv`) frente a la normal de la ciudad da en julio a septiembre 0.88 de lo que da en los meses que cuadran. Mezcla estación con periodo (2013–2025 contra 1991–2020, con la sequía de 2013–2016) y es ruidosa mes a mes (marzo sale en 160 % de la normal, noviembre en 142 %); la dejo como contexto, no como prueba.

## 3. ¿Cuánto del hueco explica cada cosa?

`t7_reparto_del_hueco.csv`. Todo relativo a los meses que cuadran.

| Mes | Le falta a la simulación (×) | Agua por hora de lluvia (×) | Horas de más sobre sus ánimos (×) | Agua × horas (×) | Estación: aeropuerto ÷ ciudad, agua (×) | Estación: horas con lluvia (×) |
|---|---|---|---|---|---|---|
| Jul | 1.28 | 1.31 | 1.02 | 1.34 | 0.84 | 0.95 |
| Ago | 1.37 | 1.21 | 1.16 | 1.40 | 1.06 | 0.99 |
| Sep | 1.34 | 1.17 | 1.06 | 1.24 | 1.20 | 1.13 |
| **Media** | **1.33** | **1.23** | **1.08** | **1.33** | **1.03** | **1.02** |

Contado en proporciones (logaritmos, para que las partes sumen): de un factor de 1.33 que le falta a la simulación, **el agua por hora explica unas tres cuartas partes (1.23) y las horas de más sobre los ánimos la cuarta parte restante (1.08). La estación, nada**: sus dos medidas dan 1.02–1.03, del lado contrario a explicar un mes seco.

Mes a mes los factores no se reparten igual (julio es casi todo agua por hora; agosto, mitad y mitad), pero los intervalos de un mes solo son anchos (±25 %), así que no me fiaría del reparto de un mes.

**Supuesto de este reparto**: que la simulación reparte la lluvia por ánimo igual todos los meses (la sección 2 de [[cuatro-ajustes|Los cuatro ajustes]] dice que lo que cae en un mes depende de sus ánimos). Si la simulación ya usa algo propio de cada mes, la columna "horas de más" cambia.

## El número por mes

Si `master` y Kendry deciden darle a la regla 2 un número por mes:

| Mes | Lo que le falta a la simulación | Lo que mide el aeropuerto (agua × horas) | Recomiendo |
|---|---|---|---|
| Jul | 1.28 | 1.34 | **1.3** |
| Ago | 1.37 | 1.40 | **1.3** |
| Sep | 1.34 | 1.24 | **1.3** |
| Los demás | 1 | (los que cuadran, por definición) | 1 |

**Recomiendo un solo 1.3 para julio a septiembre, aplicado al agua de cada aguacero** (o, lo que es lo mismo para el total, a sus picos), no a cuántos aguaceros hay. Tres razones: el número de aguaceros por día de julio a septiembre es igual al de los meses que cuadran, y lo que cambia es su fuerza; los datos no distinguen un mes del otro; y un factor por mes de 1.28 o 1.37 sería precisión que no hay.

Una alternativa más fiel a lo que muestran los datos, si se quiere: poner el factor solo en los días de temporal. Son 7–10 % de los días pero traen el 43 % del agua de julio a septiembre en el aeropuerto; para que el mes dé lo mismo, a sus aguaceros les tocaría **unos 1.7**. **No la recomiendo** sin otra mirada: dentro de los temporales de julio a septiembre están las tormentas tropicales, que el demo deja fuera.

**Una decisión para `master` antes del número**: el demo deja fuera las tormentas tropicales, pero la normal las incluye. Los días de 75 mm o más traen el 22 % del agua de julio a septiembre en el aeropuerto (6 días en 13 años con total), contra 10–17 % en los otros grupos (`t8b_dias_grandes.csv`). Sin esos días el factor medido es 1.19 en vez de 1.23–1.33. Si el demo no tiene tormentas, lo coherente es apuntar a una normal de julio a septiembre sin ellas, y entonces el factor estaría más cerca de **1.2** que de 1.3.

## Sin verificar

- **Que los días con total de 24 h representen a todos los días con lluvia.** El aeropuerto da el total sobre todo los días que llueve, y en septiembre solo la mitad de ellos. Los que lo traen tienen tantas horas de lluvia como los que no (`t3`), pero no se puede saber si dejaron la misma agua.
- **Que el SYNOP de 24 h cuente de 8:00 a 8:00.** Es la ventana de los SYNOP de las 12 UTC; se dio por buena sin ver el código nacional. El ánimo que se le asigna es el del día que cubre 16 de esas 24 horas.
- **Los días de 75 mm o más como tormentas tropicales con nombre**: los emparejé de memoria por la fecha (Isaías 2020-07-31, Fred 2021-08-12, Fiona 2022-09-20, Franklin 2023-08-23, María 2017-09-22, Matthew 2016-10-04/05). Sin verificar uno por uno.
- **Que la simulación reparta la lluvia por ánimo igual todo el año** (supuesto del reparto, sección 3). Se tomó de la sección 2 de [[cuatro-ajustes|Los cuatro ajustes]], sin leer el código.
- **Periodos distintos**: las normales son de 1991–2020; los METAR, de 2005–2025; los totales del aeropuerto, de 2013–2025. La comparación entre estaciones es de los mismos días, así que no le afecta; el factor por hora sí puede tener algo del periodo (2013–2016 fue de sequía).
- **El satélite no sirve para separar estaciones a 22 km**: IMERG se calibra con pluviómetros a 1° y suaviza a 10 km. Que no vea gradiente dice poco.
- **El `+RA` del observador**: "llega a fuerte" depende de qué tabla use Las Américas (7.6 o 10 mm/h; ya anotado en [[un-dia-de-clima-en-santo-domingo|Un día de clima]], pregunta 2). Si el observador cambió de criterio con los años, la comparación entre meses no cambia, porque todos los meses tienen los mismos años.
