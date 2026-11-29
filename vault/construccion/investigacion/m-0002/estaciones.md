---
tipo: investigacion
encargo: m-0002
parte: estaciones
fecha: 2026-11-29
trajo: agente hijo de chief-of-staff (Claude Opus)
estado: terminado
---

# m-0002 — Lo que dicen las estaciones: un día de clima en Santo Domingo, hora por hora

Respuestas a las preguntas 1, 2, 4, 5, 6, 8 y 10 del [[m-0002-como-es-un-dia-de-clima-en-santo-domingo|encargo m-0002]], y algo de la 9, con **observaciones reales de estación**, no con modelos. Cada respuesta va separada en época seca (diciembre a abril) y de lluvias (mayo a noviembre). Las horas son siempre **hora local** (UTC−4).

Gráficas, datos procesados y scripts: `vault/recursos/clima-santo-domingo/estaciones/`.

## De dónde salen los datos

| Estación | Qué es | Qué se usó |
|---|---|---|
| **Las Américas (MDSD)**, ISD 784850, OMM 78485. 18.43 N, 69.67 O, 18 m, en la costa, unos 22 km al este de la estación de la ciudad | Aeropuerto. Un METAR cada hora (a la hora en punto; en 2005, a los :54), más reportes especiales cuando algo cambia (~1 % de los reportes) y un SYNOP cada 3 h | **Fuente principal.** 180 747 METAR de 2005 a 2025 (21 años) |
| **Santo Domingo**, ISD 784860, OMM 78486. 18.43 N, 69.88 O, 14 m, en la ciudad | Estación sinóptica de ONAMET (la misma de las normales 1991–2020). Un SYNOP cada 3 h, sin METAR | Contraste de a qué hora llueve, y campos de lluvia en mm |
| Herrera (MDHE), ISD 784840 | Aeropuerto del oeste de la ciudad | **No sirve:** tiene datos hasta 2005; después, unos pocos SYNOP al año (archivo de 2024: 34 KB). |
| El Higüero / Joaquín Balaguer (MDJB), ISD 784865 | Aeropuerto al norte | No se usó (tiene datos en el ISD al menos desde 2015; queda para otra pasada si hace falta). |

Fuentes, consultadas el 2026-11-29:

1. **NOAA NCEI, Global Hourly / Integrated Surface Database (ISD).** Lista de estaciones: https://www.ncei.noaa.gov/pub/data/noaa/isd-history.csv . Archivos por año: `https://www.ncei.noaa.gov/data/global-hourly/access/<año>/<id>.csv`, que hoy redirige al bucket público de AWS `https://noaa-global-hourly-pds.s3.amazonaws.com/<año>/<id>.csv`. El campo `REM` de cada METAR trae **el texto original del METAR**, y de ahí salen casi todos los datos.
2. **Iowa Environmental Mesonet (IEM), archivo de METAR**, Universidad Estatal de Iowa: https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py?station=MDSD&data=metar&… (la consulta exacta está en `bajar_datos.sh`). Sirvió para llenar los huecos del ISD: **el ISD no tiene 2014 para MDSD** y el IEM sí.

Se unieron las dos fuentes por fecha y hora (149 009 reportes del ISD, 31 738 que solo estaban en el IEM). Cobertura resultante: entre 80 % (2006) y 99 % (2025) de las horas de cada año; 18 de los 21 años pasan de 88 % (`cobertura_por_anio.csv`).

**Todo esto es medición de estación, hecha por un observador o un sensor en un solo punto.** Nada viene de modelos ni de satélite.

### Cómo se leyó cada METAR

El script `parsear_metar.py` descifra cada reporte:

- **Llueve en la estación** si el tiempo presente trae `RA`, `DZ`, `SH`, `SHRA` o `TSRA`, con su intensidad: `-` ligera, sin signo moderada, `+` fuerte. No cuentan: `VCSH` y `VCTS` (chubasco o tormenta **en las cercanías**, de 8 a 16 km, que no cae en la estación), `RERA` (llovió antes) ni lo que va después de `TEMPO`/`NOSIG` (pronóstico).
- **Una hora con lluvia** es una hora en que al menos un reporte (normal o especial) dice que llueve.
- **Nubes de 0 a 1.** El METAR da capas con su cantidad en octavos de cielo: `FEW` = 1–2/8, `SCT` = 3–4/8, `BKN` = 5–7/8, `OVC` = 8/8 (definición de la OMM y la OACI; sin verificar contra el documento original). Tomé el punto medio: FEW = 0.19, SCT = 0.44, BKN = 0.75, OVC = 1.0. **La fracción de la hora es la de la capa más cubierta**, no la suma: en la práctica OACI cada capa se informa con su propia cantidad, y las capas se tapan unas a otras, así que la suma exagera (sin verificar). Esto da un **mínimo**: el cielo real puede estar algo más cubierto. `NSC`, `SKC` y `CAVOK` cuentan como 0. Hay dos versiones: **todas las capas** y **solo las bajas y medias** (bajo 10 000 pies, unos 3 000 m), porque los cirros altos (`SCT300`, `BKN300`) son un velo fino, no "nubes" en el sentido en que se ven.
- **Viento:** rumbo y fuerza en nudos, pasada a km/h (×1.852). Calma = `00000KT`.
- **Temperatura y rocío** en grados enteros. Humedad relativa calculada con la fórmula de Magnus.
- **Visibilidad** en metros; `9999` quiere decir **10 km o más**, y es el tope.
- **Nubarrones con rumbo:** esta estación escribe cosas como `CB/SW`, `CB/S/SW`, `TCU/NE`, `CB/ALL` (CB = cumulonimbo, nube de tormenta; TCU = cúmulo alto en crecimiento). Se leen en el cuerpo y en las observaciones (`RMK`).
- **Bruma:** `HZ` (calima), `BR` (neblina), `DU` (polvo), en el cuerpo o en `RMK`.

### Tormentas grandes fuera

Se quitaron los **71 días** en que algún reporte trae viento sostenido de 30 nudos (56 km/h) o más, o ráfagas de 45 nudos (83 km/h) o más. Es un filtro grueso: quita los días de viento de tormenta, pero no las bandas de lluvia de un huracán que pasó lejos sin viento fuerte. Con más de 7 600 días en la muestra, esas bandas pesan poco en los promedios. No usé una lista de fechas de huracanes.

---

## 1. ¿A qué hora llueve?

![[recursos/clima-santo-domingo/estaciones/q1-a-que-hora-llueve.png]]

**Respuesta.** Llueve sobre todo **por la tarde, de 13:00 a 19:00**, en las dos épocas. Pero de noche y de madrugada **también** llueve, sobre todo en la época de lluvias.

| | Seca (dic–abr) | Lluvias (may–nov) |
|---|---|---|
| Horas con lluvia, en promedio | 3.5 % | 6.6 % |
| Pico (de 14:00 a 17:00) | ~6 % de las horas | ~10 % de las horas |
| Mínimo | 0:00–1:00: ~1.4 % | 0:00–4:00 y 10:00: ~4–5 % |
| Pico ÷ madrugada | unas 4 veces | unas 2.5 veces |
| Dónde empiezan los episodios | 45 % entre 12:00 y 17:59; 13 % entre 0:00 y 5:59 | 40 % entre 12:00 y 17:59; 16 % entre 0:00 y 5:59 |

Mes por mes (panel derecho): el pico de la tarde es más fuerte de **agosto a noviembre** (12–15 % de las horas entre 13:00 y 18:00). **Mayo y junio** son distintos: la lluvia se reparte más por todo el día y la noche, sin un pico de tarde tan marcado. De diciembre a marzo sigue habiendo un pequeño pico de 13:00 a 16:00.

**La ciudad dice lo mismo.** La estación sinóptica de la ciudad (78486), que solo informa cada 3 horas, tiene la misma forma, con un poco más de lluvia que el aeropuerto y el pico a las 17:00: 11.6 % de las observaciones en lluvias y 6.7 % en seca, contra 8.4 % y 4.8 % en Las Américas a la misma hora (`contraste_ciudad_vs_aeropuerto.csv`).

**Confianza: alta** para la forma del día (21 años, casi 180 000 horas, dos estaciones que coinciden). Media para los porcentajes exactos: un chubasco de 10 minutos entre dos reportes no queda registrado, así que **los porcentajes subestiman algo** la lluvia corta.

## 2. ¿Cómo es un aguacero?

![[recursos/clima-santo-domingo/estaciones/q2-cuanto-dura-un-aguacero.png]]

Un **episodio** es una racha de reportes seguidos con lluvia. Dos rachas separadas por menos de una hora seca cuentan como una. La duración va del primer reporte con lluvia al primero sin lluvia. **La resolución es de una hora** (el METAR es horario), así que "hasta 1 h" incluye desde chubascos de 10 minutos hasta lluvias de una hora.

| | Seca | Lluvias |
|---|---|---|
| Episodios por año | ~66 | ~139 |
| Duran hasta 1 h | 58 % | 51 % |
| De 1 a 2 h | 25 % | 24 % |
| Más de 3 h | 8 % | 16 % |
| Más de 6 h | 2 % | 5 % |
| Lo más fuerte que llegan a ser: ligera / moderada / fuerte | 70 / 23 / 7 % | 57 / 30 / 13 % |
| Con truenos (`TS`) | 6 % | 40 % |
| Empiezan como lluvia ligera | 77 % | 68 % |
| Terminan como lluvia ligera | 83 % | 77 % |

**Cuánto dura según lo fuerte** (mediana): si nunca pasa de ligera, ~1 hora. Si llega a moderada, ~1 h 40 min. Si llega a fuerte, ~3 horas en lluvias y ~2 horas en seca. **Los aguaceros fuertes son los largos.**

**Cómo empieza y cómo termina:** casi todos empiezan y terminan con lluvia ligera. En los que se ponen fuertes, el patrón típico es ligera → fuerte → ligera. Con reportes horarios no se ve si el arranque es brusco a escala de minutos.

**Qué tan fuerte cae, en mm/h:** está fuera de este informe; otro agente lo saca de satélite. Lo que traen los SYNOP está más abajo, en [[#Lo que traen los campos de precipitación (AA1)|los campos de precipitación]].

**Confianza: media.** El reparto por época y la relación "más fuerte = más largo" son firmes. La duración exacta de los episodios cortos no se puede medir con datos horarios. La intensidad `-`/`+` la juzga el observador a ojo o un sensor, según la época (sin verificar cuál usa MDSD).

## 4. ¿Cómo es el cielo?

![[recursos/clima-santo-domingo/estaciones/q4-nubes-por-hora.png]]

**Respuesta.** El cielo de Santo Domingo **casi nunca está despejado del todo y casi nunca está cubierto del todo**. Lo normal es un cielo de nubes sueltas que se carga a media mañana y se vacía de noche.

Nubes bajas y medias, fracción del cielo (0–1):

| | Seca, día seco | Seca, día con lluvia | Lluvias, día seco | Lluvias, día con lluvia |
|---|---|---|---|---|
| Madrugada (3:00–6:00) | 0.32 | 0.42 | 0.30 | 0.41 |
| Las 9:00 | 0.32 | 0.43 | 0.31 | 0.43 |
| Mediodía (12:00–13:00) | **0.46** | **0.59** | **0.44** | **0.56** |
| Tarde (16:00–17:00) | 0.38 | 0.55 | 0.37 | 0.56 |
| 22:00 | 0.32 | 0.45 | 0.32 | 0.48 |

- **Las nubes crecen de golpe entre las 9:00 y las 12:00** y tocan techo al mediodía. En días secos se deshacen poco a poco por la tarde; en días de lluvia se quedan hasta las 19:00–20:00.
- **En días secos**, de todas las horas: 47 % con solo pocas nubes (`FEW`), 40–44 % con nubes dispersas (`SCT`), 8–12 % nublado (`BKN`), casi nada cubierto (`OVC`). **Despejado del todo: menos del 0.5 %.**
- **En días con lluvia:** 27 % pocas, 40 % dispersas, 27–32 % nublado, 3–6 % cubierto.
- **Con los cirros altos** (panel derecho), en lluvias la tarde se ve más velada y el cielo de un día con lluvia llega a ~0.66 a las 19:00: son los yunques de las tormentas que se extienden.
- **Los cumulonimbos (CB)** aparecen en el 75 % de las horas de 16:00 a 19:00 en lluvias y en el 18–20 % en seca (`q4_cb_tcu_por_hora.csv`). Pero esta estación anota CB con mucha facilidad: aparece en el 35–40 % de las horas de madrugada en lluvias. Ver la pregunta 8.

**Confianza: media.** La forma del día es clara y se repite en todos los grupos. Hay tres sesgos que se conocen (sin verificar con documento): (a) de noche el observador ve peor las nubes, sobre todo las altas, así que **la noche puede salir más despejada de lo que está**; (b) la regla de "la capa más cubierta" da un mínimo; (c) el METAR no informa capas finas de cirros con mucho detalle.

## 5. ¿Cómo sopla el viento?

![[recursos/clima-santo-domingo/estaciones/q5-viento-por-hora.png]]

**Respuesta.** El viento tiene **dos caras al día**, en las dos épocas: una brisa de tierra floja de noche y una brisa del mar más fuerte de tarde.

| | Seca | Lluvias |
|---|---|---|
| Noche y madrugada (0:00–8:00) | ~8 km/h, del **N–NE** (rumbo medio 22–35°), 9–12 % de calma | ~7.7 km/h, del **N–NE** (27–40°), 12–15 % de calma |
| Giro | De 9:00 a 12:00 pasa por el este | Igual, un poco antes |
| Tarde (13:00–16:00) | **~15–16 km/h**, del **SE–S** (125–143°); 1 de cada 10 horas pasa de 22 km/h | **~14–14.5 km/h**, del **SE–S** (144–150°); 1 de cada 10 pasa de 20 km/h |
| Vuelta | De 18:00 a 23:00 regresa al NE por el este | Igual |

- La tarde de la época seca sopla un poco más fuerte que la de lluvias.
- El viento **gira en el sentido de las agujas del reloj**: N → NE → E → SE → S de mañana a tarde, y de vuelta por E a NE de noche.
- Casi nunca viene del oeste ni del noroeste (menos del 2 % de las horas).
- "Variable" (`VRB`) en el 2 % de las horas.

Por qué (de memoria, sin verificar): es la mezcla del alisio del este con la brisa de mar de día y la brisa de tierra de noche, de una costa que mira al sur.

**Confianza: alta** para la forma y los rumbos. **Ojo:** el anemómetro está en un aeropuerto abierto junto al mar. En la ciudad, entre edificios y más lejos de la costa, el viento debe ser más flojo y el giro algo distinto (sin verificar).

## 6. ¿Cómo sube y baja la temperatura en un día?

![[recursos/clima-santo-domingo/estaciones/q6-temperatura.png]]

**Respuesta.**

| | Seca | Lluvias |
|---|---|---|
| Media a las 6:00–7:00 (lo más fresco) | 20.9 °C | 23.4 °C |
| Media a las 14:00 (lo más caliente) | 29.4 °C | 30.8 °C |
| Subida de la mañana | de 7:00 a 11:00, ~1.5–2.5 °C por hora | igual |
| Hora de la mínima (días completos) | entre 3:00 y 7:00 en el 77 % de los días; la más común, 6:00 | más repartida: entre 0:00 y 7:00, casi pareja |
| Hora de la máxima | 12:00–14:00 en el 80 % de los días; la más común, 13:00 | igual: 12:00–14:00 en el 77 % |

En lluvias, la mínima se reparte por toda la noche porque esas noches casi no se enfrían (la temperatura baja apenas 1 °C de medianoche al amanecer). Además los grados son enteros y, cuando hay empate, se tomó la primera hora. Eso adelanta la mínima en la tabla.

**Qué le hace un aguacero** (panel derecho; episodios que empiezan entre 9:00 y 17:00; se compara con un día seco del mismo mes a la misma hora):

- **Antes de que llueva ya refresca**: en las tres horas previas la temperatura va de 0.5 a 1.2 °C por debajo de un día seco, porque las nubes tapan el sol.
- **La caída grande llega en la primera hora**: una hora después de empezar, ~2.9 °C menos en seca y ~3.6 °C menos en lluvias. En números absolutos (lluvias): de 29.0 °C una hora antes a 27.0 °C una hora después.
- **Se recupera despacio**: seis horas después sigue 1.2 °C (seca) y 1.8 °C (lluvias) por debajo. **Después de un aguacero de tarde, el día ya no vuelve a calentar**, porque la noche llega antes de que se recupere.
- La humedad sube a la vez: de ~76 % una hora antes a ~86 % una hora después.

**Confianza: alta** para el ciclo del día. Media-alta para el efecto del aguacero: es un promedio de unos 2 200 episodios, pero mezcla aguaceros fuertes con lloviznas.

## 8. ¿De dónde viene la lluvia, y se ve llegar?

![[recursos/clima-santo-domingo/estaciones/q8-donde-se-forman-los-nubarrones.png]]

**Dónde se ven los nubarrones.** Se contaron todas las veces que el METAR señala un CB o un TCU con su rumbo, visto desde Las Américas:

- **De tarde (14:00–17:00) los nubarrones están tierra adentro**: al **NE, N y NO** (en lluvias, el 54 % de las menciones están entre NO y NE; entre SE y SO, sobre el mar, el 26 %).
- **De noche y de mañana están sobre el mar**: al **S, SO y SE** (en lluvias, el 57 % de las menciones de noche y madrugada).
- Pasa igual en las dos épocas; en la seca hay unas diez veces menos menciones.

Encaja con la brisa de la pregunta 5: de día, el aire del mar entra a la isla y las tormentas crecen sobre tierra; de noche crecen sobre el mar, que está más tibio (explicación de memoria, sin verificar). **Para la vista desde una azotea mirando al norte, eso quiere decir que las tormentas de tarde se forman delante, sobre tierra.** Desde Las Américas el norte es la llanura costera; que esas sean las nubes que Kendry ve sobre las montañas, desde la ciudad, no lo dicen los datos (es lo que hay que preguntarle).

**¿Se ve llegar?** Se miraron las 3 horas antes de cada episodio:

| | Seca | Lluvias |
|---|---|---|
| Había chubasco o tormenta **en las cercanías** (`VCSH`/`VCTS`) en las 3 h previas | **41 %** de los episodios | **39 %** |
| Lo mismo, en cualquier momento sin lluvia (la tasa base) | 6 % | 8 % |
| Tiempo desde el primer `VCSH`/`VCTS` hasta que llueve (mediana) | ~80 min | ~87 min |
| El aviso llega menos de 1 h antes | 17 % | 17 % |
| Había CB/TCU en las 3 h previas | 31 % (base: 11 %) | 84 % (base: 58 %) |

- **`VCSH` sí avisa**: antes de un aguacero aparece unas 5 veces más que en una hora cualquiera, y típicamente **una hora y media antes**. Es decir: en 4 de cada 10 aguaceros, el chubasco se ve cerca antes de que llegue.
- **El CB avisa poco en lluvias**, porque está casi siempre (58 % de las horas sin lluvia). En la seca sí distingue: si hay CB, es tres veces más probable que llueva pronto.
- **Hacia dónde se mueven las tormentas: los datos no lo dicen.** El METAR casi nunca lo anota (en 21 años, dos veces `MOV`). El último CB antes de llover suele estar al NE, SE o S, pero se reparte por todos lados (`q8_rumbo_ultimo_cb_antes_de_llover.csv`).

**Confianza: media.** Las direcciones son lo que anota un observador a ojo, y esta estación anota CB con mucha generosidad. El contraste entre día y noche es muy claro y se repite en todos los años. El tiempo de aviso tiene un tope: solo se miraron 3 horas.

## 9. ¿Cuánto tarda en secarse todo? (parcial)

Las estaciones no miden si el suelo está mojado. Lo que sí miden es **la humedad del aire después de que para de llover** (`q9_humedad_despues_de_llover.csv`):

- **Si para de día** (entre 6:00 y 16:00): justo al parar, la humedad está 13 puntos por encima de un día seco a esa hora (~84–86 %). Baja unos 2 puntos por hora y a las 3 h va 6–8 puntos por encima; a las 6 h, 4–5. **Para que el aire vuelva a lo normal hacen falta unas 3 a 6 horas**, y si para tarde ya no vuelve: llega la noche.
- **Si para de noche**: el aire está saturado (92–93 %) y se queda así hasta la mañana. De noche no se seca nada.

Del suelo, los charcos y las paredes no hay datos aquí. **Sin verificar**; es para preguntarle a Kendry.

## 10. ¿De qué depende qué tan claro está el aire?

![[recursos/clima-santo-domingo/estaciones/q10-claridad-del-aire.png]]

**Lo primero: este dato no alcanza para las montañas.** El METAR deja de contar a los 10 km (`9999` = "10 km o más"), y las montañas que se ven desde la ciudad están mucho más lejos (sin verificar a qué distancia). **Ningún dato de estación dice si las montañas se ven nítidas o borrosas.** Para eso harían falta otras fuentes (polvo y aerosoles medidos por satélite, por ejemplo), que no se buscaron aquí.

Lo que sí dicen:

- **Bajar de 10 km es raro y casi siempre es por la lluvia.** En lluvias, de 14:00 a 18:00, la visibilidad baja de 10 km en el 19–21 % de las horas; si se quitan las horas con lluvia, en el 11–13 %. De noche, sin lluvia, ~1 %.
- **Hay un pequeño pico temprano, de 7:00 a 8:00**, sobre todo en la seca (7 % de las horas sin lluvia): es la **neblina** de la madrugada (`BR`). Cuando hay `BR` la humedad está en 94 %, el viento casi en calma (7 km/h) y la visibilidad baja a unos 5 km. Se disipa antes de las 10:00.
- **Polvo (`DU`)**: aparece de mayo a septiembre, más en julio y agosto, y con visibilidad de 10 km o más. Encaja con el polvo del Sahara, que cruza el Atlántico en verano (de memoria, sin verificar).
- **Calima (`HZ`)**: casi toda está en enero a marzo de 2010.
- **Los códigos de bruma no son de fiar como estadística.** Dependen de quién estaba de turno: el 2009 tiene polvo en el 15 % de sus horas, y casi todos los demás años, menos del 0.5 %. La calima es casi toda de un solo trimestre. Junio de 2020 tiene polvo (pudo ser la gran nube de polvo sahariano de ese mes; sin verificar).
- **La humedad no explica la claridad de día**: sin lluvia, la visibilidad baja de 10 km en el 3–6.5 % de las horas con cualquier humedad (`q10_visibilidad_segun_humedad.csv`). Con poco viento y la humedad cerca del 95 % al amanecer, neblina.

**Confianza: baja** para todo lo que sea "qué tan nítido se ve lejos". Alta para "la lluvia es lo que más tapa la vista cerca" y para "hay neblina al amanecer en la seca".

---

## Lo que traen los campos de precipitación (AA1)

Fuera de lo que se pidió, como dato. Los SYNOP de Las Américas (78485) y de la ciudad (78486) traen a veces un campo de lluvia en milímetros (`AA1`–`AA3`) para un período de 1, 2, 3, 6, 12, 15 o 24 horas (`precipitacion_synop.py`, `precipitacion_synop.csv`).

- **Hay pocos y están mezclados.** En Las Américas: 564 valores de 1 hora en 21 años, 770 de 3 horas, 1 350 de 24 horas. Los totales de 24 h casi no existen antes de 2013 (menos de 10 al año); de 2013 en adelante, 80–150 al año. Algunos "períodos" (0 horas, 15 horas) no tienen sentido y hay valores de relleno (999.x mm).
- **Lo que dicen, con cautela:** cuando un período de 1 hora tiene lluvia, la mediana es **2 mm en lluvias y 1 mm en seca**, y 1 de cada 10 pasa de **10 mm** (lluvias) o de 6 mm (seca). En la ciudad, parecido (mediana 2 y 1 mm; 1 de cada 10 pasa de 11 y 9 mm). Esto incluye las horas en que solo llovió un rato.
- **No sirven para medir la intensidad.** Son pocos, no se sabe si faltan porque no llovió o porque no se informó, y la hora de corte no siempre cuadra. Sirven, a lo sumo, para comprobar el orden de magnitud de lo que salga de satélite.

---

## Problemas que encontré

- **La dirección de NCEI cambió.** `ncei.noaa.gov/data/global-hourly/access/…` ya no da el archivo: redirige (301) al índice del bucket de AWS. Los archivos se bajan directo de `noaa-global-hourly-pds.s3.amazonaws.com`.
- **El ISD no tiene 2014 para Las Américas** (404). Lo llené con el IEM. A su vez, el IEM tiene huecos en 2006, 2011, 2015 y 2016, que el ISD cubre. Unidos, la cobertura es de 80–99 % por año.
- **El año 2025** está completo en el IEM. En el ISD llega hasta agosto (la lista de estaciones dice que el último dato es del 2025-08-24).
- **Las Américas no sale en la lista del ISD como "DR"**: está bajo el país "DO" (`784850, DE LAS AMERICAS INTL`), y las demás estaciones bajo "DR". Buscar por país la deja fuera.
- **Herrera (MDHE) dejó de reportar en serio en 2005–2006.** Para el oeste de la ciudad no hay estación horaria útil. MDJB (El Higüero) quedó sin mirar.
- **Formatos fuera de norma en los METAR de MDSD**: cosas pegadas como `8000-RA`, `9999-TS`, `TSVCSH`, `TS/VCRA`, `CB/S/SW`, `HZ/ALL`, `DU ALL QDS` en las observaciones, y casi todos los reportes marcados `COR`. El parser los maneja; los detalles están en `parsear_metar.py`.
- **Temperatura y rocío en grados enteros** en el METAR. Con eso la hora de la mínima sale imprecisa cuando hay empate.
- **La estación anota CB con mucha facilidad**: en el 35–40 % de las horas de madrugada en lluvias. Por eso el CB sirve poco como aviso, y lo que se diga de las nubes de tormenta hay que tomarlo como "lo que anota el observador".
- **Los códigos de bruma (HZ, DU) cambian mucho de un año a otro**, más por quién observa que por el aire.
- **Una corrección mía:** la primera versión del parser separaba mal el viento (`04006KT`) y no leía las observaciones (`RMK`); se corrigió y se volvió a correr todo.

## Cómo volver a sacar todo

`bash vault/recursos/clima-santo-domingo/estaciones/bajar_datos.sh /una/carpeta/de/trabajo`, con `PY` apuntando a un Python con pandas, numpy y matplotlib. Baja los datos crudos (~115 MB, no van al repositorio), descifra los METAR y vuelve a hacer los CSV y las gráficas. Los datos descifrados de los 21 años están en `metar_mdsd.csv.gz` (1.4 MB, un renglón por reporte), así que `analizar.py` se puede correr sin volver a bajar nada.

## Preguntas para Kendry

Lo que los datos no pueden decir y él sí, desde la ciudad:

1. **Desde tu azotea, una tarde de agosto o septiembre, ¿de dónde ves venir el aguacero?** ¿Se arma sobre las montañas al norte y baja, aparece encima de la ciudad, o entra del mar? El aeropuerto ve los nubarrones de tarde tierra adentro (N, NE, NO) y los de noche sobre el mar. Y cuando lo ves venir, ¿cuánto tarda en llegar? El dato dice que, cuando se avisa, suele ser una hora y media antes.
2. **¿Te acuerdas de aguaceros de madrugada?** En lluvias, el aeropuerto reporta lluvia en el 4–5 % de las horas de la noche: la mitad de lo que llueve en el pico de la tarde, que no es poco. ¿En tu casa se oye llover de noche con esa frecuencia, o son raros?
3. **¿Cuántos días al año ves las montañas nítidas, y en qué meses?** ¿Notas días de cielo lechoso o amarillento en junio, julio o agosto (el polvo del Sahara)? Ningún dato de estación lo dice: el aeropuerto no mide más allá de 10 km.
4. **Después de un aguacero fuerte de tarde, ¿cuánto tarda en secarse la azotea o la calle?** ¿Y qué cambia: si sale el sol después, si hay brisa? El aire vuelve a su humedad normal en unas 3 a 6 horas, pero eso no es el suelo.
5. **En tu casa, ¿la brisa de tarde viene del mar y de noche casi se calma?** En el aeropuerto, junto al mar, pasa de unos 8 km/h del NE de noche a unos 15 km/h del SE–S de tarde. En la ciudad puede ser más floja o venir de otro lado.
