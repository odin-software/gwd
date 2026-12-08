---
tipo: investigacion
encargo: m-0004
fecha: 2026-12-08
trajo: agente hijo de chief-of-staff (Claude Opus)
sesion: chief-of-staff
estado: terminado
---

# m-0004 — Las nubes por ánimo y hora

Responde el [[m-0004-las-nubes-por-animo-y-hora|encargo m-0004]]: cuánta nube hay a cada hora del día según el ánimo, en los partes horarios (METAR) del aeropuerto Las Américas (MDSD), 2005–2025. Los partes son los del [[estaciones|informe de estaciones]] (m-0002) y los ánimos, los de [[animos-del-dia|Los ánimos del día, contados]] (m-0003). Todo es **hora local (UTC−4)**.

Script y CSV: `vault/recursos/clima-santo-domingo/nubes/`. Se vuelve a sacar todo con, desde la raíz del repositorio:

```
python -I vault/recursos/clima-santo-domingo/nubes/nubes.py
```

(Python con pandas y numpy; se corrió con Python 3.12, pandas 3.1.2.)

## En corto

- **La nube de un día tranquilo:** 0.30 de cielo toda la noche y la mañana, sube de golpe entre las 10:00 y las 11:00 a 0.42–0.44, y se va deshaciendo por la tarde hasta 0.33–0.35 a las 17:00. Igual en las dos épocas.
- **Un día Cargado amanece igual que uno Tranquilo**, como dijo Kendry: de la medianoche a las 9:00 la diferencia es cero (0.01 o menos). **La diferencia aparece a las 11:00, un poco antes del mediodía**, y es más grande de 15:00 a 19:00, cuando el Cargado se queda en 0.43–0.50 y el Tranquilo baja a 0.33–0.37. El Cargado sigue más nublado hasta pasada la medianoche.
- **De temporal es otro día:** amanece ya a 0.45–0.50, llega a 0.65–0.71 entre las 9:00 y las 12:00 y no baja de 0.53 en toda la luz. Esta curva sale inflada por definición (el ánimo se define en parte por su cielo gris de mañana).
- **Un día se aparta poco de su curva** (la mitad de los días, entre −0.06 y +0.05 de media), pero **una hora se aparta mucho** (desviación de 0.16–0.21). La nube cambia más de hora en hora que de día en día.
- **Un aguacero carga el cielo desde unas 2 horas antes** (+0.05 a +0.08 sobre la curva), lo llena mientras llueve (+0.26 a +0.31; cielo de 0.75–0.82) y **tarda más en irse que en llegar**: 4 horas después todavía está +0.08 sobre la curva. La fuerza casi no cambia la forma; el fuerte llega algo más lleno.
- **Despejado del todo casi no pasa** (0.1–0.3 % de las horas, y casi solo de madrugada en la seca). **Cubierto del todo, el 1 % de las horas secas y el 23 % de las horas con lluvia**; en De temporal de lluvias, el 20 % de sus horas.

## Cómo se midió

### De los grupos del parte a una fracción de 0 a 1

Se usan los valores que ya dejó el informe de estaciones (`parsear_metar.py`), sin cambiarlos, para que este estudio y los anteriores digan lo mismo:

| Grupo | Octavos de cielo | Fracción |
|---|---|---|
| `FEW` (pocas) | 1–2 | 0.19 |
| `SCT` (dispersas) | 3–4 | 0.44 |
| `BKN` (nublado) | 5–7 | 0.75 |
| `OVC` (cubierto) | 8 | 1.00 |
| `NSC`, `SKC`, `CLR`, `NCD`, `CAVOK` | — | 0 |

Es el punto medio de cada rango. **Las capas se juntan tomando la más cubierta**, no sumándolas: cada capa del parte dice cuánto cielo tapa ella, y unas capas tapan a otras, así que sumar exagera. Eso da un **mínimo** del cielo cubierto. Para ver cuánto cambia, el script saca también una segunda versión que trata las capas como independientes (1 − (1 − a)(1 − b)…), que da un máximo razonable: sube las curvas 0.02–0.06 en Tranquilo y Cargado y hasta 0.10 en De temporal, **sin cambiar la forma** (columnas `bajas_comb` y `total_comb` de `p1_curva_por_animo_y_hora.csv`).

Dos medidas, como en m-0002:

- **Nube baja y media** (`nubes_bajas`): solo capas bajo 10 000 pies (unos 3 000 m). Es la nube que se ve como nube. **Es la medida principal.**
- **Nube total** (`nubes_total`): con los cirros altos.

**`VV` (cielo oscurecido, visibilidad vertical)** no lo lee el descifrador de m-0002, y no aparece en ningún parte del archivo; las horas sin ningún grupo de nubes (0.2 % de los partes) quedan fuera, no como cero.

**La hora:** el parte rutinario más cercano a cada hora, igual que en `animos.py`. En esta estación casi todos los rutinarios son a la hora en punto. Los episodios de lluvia son los mismos de `animos.py` (horas seguidas con lluvia en la estación; un hueco de una hora no corta); la carga y la clasificación de días se copiaron del script de m-0003, y el ánimo de cada día se lee de `dias_animo.csv`. Entran las 7 022 jornadas completas de m-0003: 165 208 horas con cielo.

### "Lejos de la lluvia": 3 horas antes y 6 después

Una hora cuenta para la curva si **no llueve, no va a empezar a llover en las próximas 3 horas y no acabó de llover hace 6 horas o menos**.

*Por qué.* Se midió cuánto se aparta la nube de la curva alrededor de los aguaceros aislados (`p3_margen_hasta_8h.csv`, nube baja):

| Horas | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Antes de empezar | +0.10 | +0.07 | +0.04 | +0.03 | +0.02 | +0.02 | +0.01 | +0.01 |
| Después de acabar | +0.20 | +0.15 | +0.11 | +0.08 | +0.06 | +0.05 | +0.04 | +0.04 |

Antes del aguacero el efecto se apaga en unas 3 horas; después dura el doble. Pasadas 6 horas queda un +0.04 que ya no baja: es que un día con lluvia es un día algo más nublado en todo, no el aguacero.

**El margen casi no mueve las curvas** (`p1_sensibilidad_al_margen.csv`): con márgenes de 0, 2, 3, 3/6, 6 o 6/12 horas, la nube de Tranquilo y Cargado a cada tramo del día cambia 0.02 o menos, salvo el Cargado de lluvias a media tarde (0.48 sin margen, 0.43 con cualquier margen). De temporal se mueve más (hasta 0.06), porque le quedan pocas horas.

Lo que deja fuera: el 6–10 % de las horas de los Tranquilo, el 31 % de las de los Cargado y el 47–67 % de las de De temporal (`p1_horas_lejos_de_lluvia.csv`). **Ojo con eso en el Cargado:** su curva de tarde es la de las tardes que no llovieron en el aeropuerto; las tardes con aguacero están en la respuesta 3.

## 1. La curva de cada ánimo sin lluvia

**Nube baja y media**, media de cada hora lejos de la lluvia (`p1_curva_por_animo_y_hora.csv`). Cada casilla tiene entre 103 y 1 831 días; las de De temporal son las más flacas (103–194).

| Hora | Seca, Tranquilo | Seca, Cargado | Seca, De temporal | Lluvias, Tranquilo | Lluvias, Cargado | Lluvias, De temporal |
|---|---|---|---|---|---|---|
| 0:00 | 0.31 | 0.33 | 0.43 | 0.31 | 0.30 | 0.38 |
| 1:00 | 0.31 | 0.33 | 0.44 | 0.29 | 0.30 | 0.40 |
| 2:00 | 0.31 | 0.32 | 0.45 | 0.30 | 0.29 | 0.41 |
| 3:00 | 0.32 | 0.32 | 0.46 | 0.30 | 0.29 | 0.43 |
| 4:00 | 0.31 | 0.33 | 0.48 | 0.30 | 0.29 | 0.45 |
| 5:00 | 0.31 | 0.32 | 0.49 | 0.29 | 0.29 | 0.46 |
| 6:00 | 0.30 | 0.31 | 0.52 | 0.30 | 0.28 | 0.49 |
| 7:00 | 0.31 | 0.31 | 0.62 | 0.30 | 0.29 | 0.54 |
| 8:00 | 0.30 | 0.30 | 0.69 | 0.29 | 0.27 | 0.56 |
| 9:00 | 0.30 | 0.31 | 0.70 | 0.31 | 0.28 | 0.60 |
| 10:00 | 0.33 | 0.36 | 0.71 | 0.39 | 0.39 | 0.65 |
| 11:00 | 0.42 | **0.47** | 0.71 | 0.43 | **0.46** | 0.67 |
| 12:00 | 0.44 | 0.52 | 0.70 | 0.43 | 0.47 | 0.65 |
| 13:00 | 0.43 | 0.53 | 0.68 | 0.41 | 0.45 | 0.61 |
| 14:00 | 0.41 | 0.52 | 0.65 | 0.37 | 0.43 | 0.60 |
| 15:00 | 0.40 | 0.51 | 0.61 | 0.35 | 0.42 | 0.57 |
| 16:00 | 0.37 | 0.49 | 0.57 | 0.34 | 0.43 | 0.53 |
| 17:00 | 0.35 | 0.49 | 0.55 | 0.33 | 0.44 | 0.54 |
| 18:00 | 0.34 | **0.50** | 0.54 | 0.32 | **0.44** | 0.53 |
| 19:00 | 0.34 | 0.50 | 0.55 | 0.33 | 0.45 | 0.55 |
| 20:00 | 0.32 | 0.45 | 0.48 | 0.33 | 0.41 | 0.50 |
| 21:00 | 0.31 | 0.42 | 0.47 | 0.32 | 0.38 | 0.46 |
| 22:00 | 0.30 | 0.38 | 0.46 | 0.30 | 0.35 | 0.45 |
| 23:00 | 0.30 | 0.37 | 0.45 | 0.30 | 0.33 | 0.44 |

**Nube total** (con cirros), misma fuente:

| Hora | Seca, Tranquilo | Seca, Cargado | Seca, De temporal | Lluvias, Tranquilo | Lluvias, Cargado | Lluvias, De temporal |
|---|---|---|---|---|---|---|
| 0:00 | 0.32 | 0.34 | 0.45 | 0.39 | 0.39 | 0.48 |
| 3:00 | 0.33 | 0.34 | 0.47 | 0.37 | 0.37 | 0.52 |
| 6:00 | 0.31 | 0.32 | 0.53 | 0.37 | 0.35 | 0.55 |
| 9:00 | 0.34 | 0.35 | 0.71 | 0.41 | 0.41 | 0.67 |
| 11:00 | 0.44 | 0.49 | 0.71 | 0.48 | 0.51 | 0.70 |
| 12:00 | 0.46 | 0.53 | 0.70 | 0.48 | 0.51 | 0.68 |
| 15:00 | 0.42 | 0.53 | 0.63 | 0.44 | 0.50 | 0.68 |
| 17:00 | 0.38 | 0.52 | 0.57 | 0.44 | 0.56 | 0.65 |
| 18:00 | 0.37 | 0.52 | 0.55 | 0.45 | **0.58** | 0.67 |
| 19:00 | 0.38 | 0.52 | 0.56 | 0.47 | 0.58 | 0.67 |
| 21:00 | 0.33 | 0.44 | 0.48 | 0.42 | 0.51 | 0.59 |
| 23:00 | 0.32 | 0.38 | 0.45 | 0.38 | 0.43 | 0.54 |

(Las 24 horas están en el CSV.)

**Nube baja y total cuentan casi la misma historia, con una diferencia:** en la época de lluvias los cirros suman 0.07–0.10 a toda hora, y **en la tarde del día Cargado la nube total sigue subiendo hasta las 18:00–19:00 (0.58) mientras la baja se queda quieta en 0.44**. Son los yunques de las tormentas que se extienden por arriba. En la seca casi no hay cirros (la total es 0.01–0.03 más que la baja).

### ¿Un día Cargado amanece como uno Tranquilo?

**Sí. Los datos le dan la razón a Kendry.** Media por día de cada tramo, lejos de la lluvia (`p1_cargado_contra_tranquilo.csv`). "Separación" es la probabilidad de que un día Cargado tenga más nube que uno Tranquilo: 50 % es ninguna.

| Nube baja | Seca, Tranquilo | Seca, Cargado | Diferencia (95 %) | Separación | Lluvias, Tranquilo | Lluvias, Cargado | Diferencia (95 %) | Separación |
|---|---|---|---|---|---|---|---|---|
| Madrugada 3–5 h | 0.31 | 0.32 | +0.01 (−0.01 a +0.02) | 51 % | 0.30 | 0.30 | −0.00 (−0.01 a +0.01) | 49 % |
| Amanecer 6–9 h | 0.30 | 0.31 | +0.01 (−0.01 a +0.02) | 51 % | 0.31 | 0.29 | −0.02 (−0.03 a −0.01) | 47 % |
| Mediodía 12–14 h | 0.43 | 0.53 | **+0.10** (+0.08 a +0.11) | 68 % | 0.40 | 0.45 | **+0.05** (+0.04 a +0.06) | 61 % |
| Tarde 15–18 h | 0.36 | 0.49 | **+0.13** (+0.11 a +0.15) | 73 % | 0.34 | 0.43 | **+0.10** (+0.09 a +0.11) | 69 % |
| Noche 20–23 h | 0.31 | 0.39 | +0.08 (+0.07 a +0.10) | 64 % | 0.31 | 0.37 | +0.06 (+0.05 a +0.07) | 61 % |

- **Hasta las 9:00 no hay diferencia**, ni en la nube baja ni en la total. En lluvias, el amanecer del Cargado es incluso un pelo más limpio (−0.02), una diferencia que se mide pero no se vería.
- **A las 10:00 las nubes de la mañana crecen igual en los dos** (0.39 y 0.39 en lluvias). **A las 11:00 el Cargado ya va adelante** (+0.03 a +0.05) y la distancia crece toda la tarde. Así que "la diferencia aparece después del mediodía" es casi exacto: empieza una hora antes, y lo que de verdad separa los dos ánimos es que **el Tranquilo se deshace por la tarde y el Cargado no**.
- **El Cargado queda más nublado de noche** (+0.06 a +0.08 de 20:00 a 23:00): los restos de la tormenta de tarde.
- Quitar los días dudosos de m-0003 no cambia nada de esto en más de 0.02 (`p1_curva_sin_dudosos.csv`).

## 2. Cuánto varía de un día a otro

Para cada día con al menos 12 horas lejos de la lluvia (6 de ellas de luz), la media de cuánto se aparta cada hora de la curva de su ánimo, en nube baja (`p2_cuanto_se_aparta_un_dia.csv`; día a día en `p2_apartamiento_por_dia.csv`):

| | Días | La mitad de los días cae entre | 9 de cada 10 caen entre | Desviación del día | Desviación de una hora |
|---|---|---|---|---|---|
| Seca, Tranquilo | 1 823 | −0.06 y +0.05 | −0.12 y +0.16 | 0.09 | 0.17 |
| Seca, Cargado | 488 | −0.06 y +0.05 | −0.13 y +0.17 | 0.09 | 0.18 |
| Seca, De temporal | 105 | −0.06 y +0.08 | −0.21 y +0.19 | 0.12 | 0.21 |
| Lluvias, Tranquilo | 1 740 | −0.06 y +0.05 | −0.11 y +0.14 | 0.08 | 0.16 |
| Lluvias, Cargado | 1 022 | −0.06 y +0.05 | −0.11 y +0.15 | 0.08 | 0.16 |
| Lluvias, De temporal | 89 | −0.04 y +0.11 | −0.19 y +0.17 | 0.12 | 0.21 |

Con la nube total los rangos son algo más anchos (9 de cada 10 entre −0.17 y +0.23 en lluvias, por los cirros).

- **Un día entero se aparta poco de su curva**: una décima de cielo para arriba o para abajo cubre casi todos los días. La mediana es un poco negativa (−0.01): hay más días algo más limpios que la curva, y unos pocos bastante más cargados.
- **Una hora sola se aparta el doble** (desviación 0.16–0.21). Lo que cambia el cielo es la hora, no el día: la curva media es suave, pero **cada hora real salta entre pocas, dispersas y nublado** (0.19, 0.44, 0.75). El CSV de la curva trae, por hora, entre qué valores cae el 80 % de las horas (`_p10`, `_p90`).
- **La mañana casi no avisa de la tarde:** un día más nublado que su curva por la mañana apenas lo es por la tarde (correlación 0.05–0.15; 0.14–0.31 en De temporal).
- **De un día al siguiente sí se pega algo** (correlación 0.18–0.37): una racha de días más grises o más limpios que su ánimo es real, pero floja.
- **De temporal tiene pocos días que contar** (89–105), porque le quedan pocas horas lejos de la lluvia; sus rangos son menos firmes.

## 3. Lo que hace un aguacero

Episodios **aislados** (ningún otro episodio en las 4 horas antes ni en las 4 después), para que un aguacero no se mezcle con el siguiente. La nube se compara con la curva del ánimo del día en que empieza, a esa hora. "Primera hora" es la hora en que empieza; "durante" son las demás horas del episodio (los de una sola hora no tienen). La fuerza es lo más fuerte a que llega el episodio.

Conteo (`p3_conteo_de_episodios.csv`): aislados, 2 365 de 3 526. Por fuerza: 1 427 ligeros, 687 moderados, 251 fuertes (en cada hora cuentan unos pocos menos, los que tienen parte con cielo). **Fuerte en Tranquilo** (16 episodios, 11 aislados) **es muy poco** y no se da por separado; el corte por fuerza se hace sobre todos los ánimos juntos y por época. Las celdas con menos de 30 episodios quedan vacías en los CSV.

**Nube baja, por fuerza** (`p3_aguacero_por_fuerza.csv`). Arriba, la nube; abajo, cuánto sobre la curva de su ánimo:

| | 4 h antes | 3 h | 2 h | 1 h | Primera hora | Durante | 1 h después | 2 h | 3 h | 4 h |
|---|---|---|---|---|---|---|---|---|---|---|
| Ligera (1 427) | 0.44 | 0.46 | 0.50 | 0.54 | 0.64 | 0.74 | 0.61 | 0.56 | 0.51 | 0.48 |
| Moderada (687) | 0.43 | 0.45 | 0.49 | 0.53 | 0.63 | 0.75 | 0.63 | 0.57 | 0.52 | 0.49 |
| Fuerte (251) | 0.47 | 0.49 | 0.52 | 0.56 | 0.66 | **0.82** | 0.68 | 0.61 | 0.56 | 0.51 |
| *Sobre la curva:* ligera | +0.04 | +0.05 | +0.08 | +0.12 | +0.22 | +0.28 | +0.20 | +0.14 | +0.11 | +0.08 |
| moderada | +0.01 | +0.02 | +0.05 | +0.09 | +0.19 | +0.26 | +0.21 | +0.15 | +0.11 | +0.08 |
| fuerte | +0.01 | +0.02 | +0.04 | +0.08 | +0.17 | +0.31 | +0.22 | +0.16 | +0.12 | +0.09 |

Con la nube total la forma es la misma, 0.02–0.07 más alta antes y después (durante: 0.75, 0.76 y 0.83).

**Por época y fuerza** (`p3_aguacero_por_epoca_y_fuerza.csv`) sale igual; la seca tiene 61 fuertes, apenas sobre el mínimo. **Por ánimo** (`p3_aguacero_por_animo.csv`), nube baja sobre la curva:

| | 2 h antes | Primera hora | Durante | 2 h después | 4 h después |
|---|---|---|---|---|---|
| Seca, Tranquilo (239) | +0.11 | +0.30 | +0.40 | +0.20 | +0.10 |
| Seca, Cargado (449) | +0.07 | +0.19 | +0.26 | +0.12 | +0.06 |
| Seca, De temporal (186) | +0.01 | +0.13 | +0.22 | +0.11 | +0.06 |
| Lluvias, Tranquilo (317) | +0.09 | +0.24 | +0.37 | +0.17 | +0.09 |
| Lluvias, Cargado (874) | +0.08 | +0.21 | +0.30 | +0.14 | +0.08 |
| Lluvias, De temporal (268) | +0.04 | +0.15 | +0.28 | +0.15 | +0.10 |

Lo que dice:

- **El cielo empieza a cargarse unas 2 horas antes** del aguacero y se nota de verdad en la hora previa (+0.08 a +0.12). Con la fuerza no se adelanta: el fuerte no avisa antes que el ligero.
- **Mientras llueve, el cielo medio es 0.74–0.82, no 1.** En el parte, una hora de lluvia lleva `OVC` solo una de cada cuatro veces (respuesta 4); lo normal es `BKN` con huecos. El aguacero fuerte es el que más se acerca a cubierto.
- **Después, la nube se va despacio**: a las 4 horas todavía está +0.08 sobre la curva, y a las 6, +0.05 (ver el margen). Se va al doble de lento de lo que llega.
- **La fuerza cambia poco**: el fuerte llena el cielo algo más mientras llueve (+0.31 contra +0.26–0.28) y tarda un poco más en irse. La diferencia entre ligero y moderado no se ve.
- **Sobre la curva, el salto es mayor en el día Tranquilo** (porque parte de un cielo más limpio) y menor en De temporal (que ya está gris). Medido en nube a secas, el aguacero deja el cielo parecido en los tres ánimos (0.68–0.82 mientras llueve).

Con todos los episodios, no solo los aislados (`p3_aguacero_por_fuerza_todos.csv`), las horas de antes y después salen 0.03–0.05 más cargadas, porque se cuelan otros aguaceros.

## 4. Los extremos

Todas las horas con cielo de días clasificados, con y sin lluvia (`p4_extremos_por_animo.csv`):

| | Despejado del todo | A lo sumo pocas nubes (≤ `FEW`) | Nublado o más, nube baja (≥ `BKN`) | Cubierto del todo (`OVC`) |
|---|---|---|---|---|
| Seca, Tranquilo | 0.3 % | 44 % | 11 % | 0.2 % |
| Seca, Cargado | 0.2 % | 29 % | 26 % | 0.7 % |
| Seca, De temporal | 0.1 % | 12 % | 60 % | 8 % |
| Lluvias, Tranquilo | 0.05 % | 30 % | 8 % | 0.6 % |
| Lluvias, Cargado | 0.05 % | 22 % | 18 % | 1.3 % |
| Lluvias, De temporal | 0 % | 5 % | 63 % | **20 %** |
| Horas sin lluvia | 0.1 % | 31 % | 15 % | 1.0 % |
| Horas con lluvia | 0 % | 1 % | 82 % | **23 %** |

**Despejado del todo casi no existe en el parte**: 1 hora de cada 700. Cuando pasa, es de madrugada en la seca (0.6–0.9 % de las horas de 1:00 a 4:00; `p4_extremos_por_hora.csv`), en diciembre a marzo (`p4_extremos_por_mes.csv`). Además depende del observador: 2006 tiene 1 % de horas despejadas y desde 2020 casi ninguna (`p4_extremos_por_anio.csv`). **Lo que sí es común es el cielo de "pocas nubes"** (`FEW`, 1–2 octavos): la mitad de las horas de noche en la seca y un tercio en lluvias, y casi nunca al mediodía (6–9 % a las 12:00).

**Cubierto del todo** es raro fuera de la lluvia y de De temporal:

- **Cuándo:** en lluvias, de 15:00 a 21:00 (3.5–4.7 % de esas horas, contra 2.3 % de mañana); en la seca, al caer la tarde (1.5–1.9 % de 18:00 a 21:00). Por mes, **mayo** es el más cubierto (3.7 % de las horas), seguido de octubre (3.5 %); enero, febrero y diciembre, 0.6–0.8 %.
- **Con qué:** de las horas cubiertas de un día De temporal de lluvias, 70 % llueve, 22 % está a pocas horas de lluvia y solo 7 % está lejos de ella (`p4_cubierto_segun_lluvia.csv`). En un día Tranquilo, la mitad de sus (pocas) horas cubiertas está lejos de la lluvia: una capa gris de mañana que no llovió.

## Sin verificar

- **Las fracciones de cada grupo** (FEW 1–2 octavos, etc.) y que cada capa del parte dice cuánto tapa ella sola: es la convención OMM/OACI tal como la tomó m-0002, sin verificar contra el documento. Si la estación informara las capas acumuladas (como en la práctica de EE. UU.), la regla de "la capa más cubierta" sería exacta y no un mínimo.
- **Que de noche el observador ve menos nube**, sobre todo alta: la noche puede salir más limpia de lo que está, y el salto de las 10:00 puede ser en parte que con luz se ve mejor. No lo comprobé (por ejemplo, contra satélite).
- **Que "despejado" casi no exista por cómo se escribe el parte** (el observador pone `FEW` con poca nube) y no porque el cielo nunca esté limpio. El cambio de un año a otro (1 % en 2006, casi 0 desde 2020) apunta al observador, pero no lo separé del clima.
- **Que los 0.04 que quedan sobre la curva 6–8 horas después de un aguacero son "día de lluvia más nublado" y no efecto del aguacero.** Es la lectura más simple; no la probé.
- **Que los yunques explican que la nube total del Cargado suba hasta las 19:00** mientras la baja no. Encaja con lo que dice m-0002 de los cirros, pero el parte no dice de dónde viene el cirro.
- **Que lo que se ve desde el aeropuerto, junto al mar, vale para una azotea en la ciudad** (lo mismo que en m-0003).

## Para decidir

1. **¿La vista usa la nube baja o la total?** Recomiendo **la baja como la nube que se ve**, y los cirros aparte, como un velo: en la seca casi no cambia nada, y en lluvias los cirros son lo que pinta el yunque del Cargado al caer la tarde. Esto toca al contrato (de `master`) y a cómo se pinta (de `visual`).
2. **¿Un cielo de 0 existe en el mundo?** En el parte no: el piso real de una noche limpia es "pocas nubes" (0.19 en la escala). Recomiendo que el piso de la curva sea ~0.1–0.2 y que el cielo limpio del todo sea un evento muy raro de madrugada en la seca, no un estado normal. Es decisión de `master` con Kendry.
3. **La curva es una media; la hora real salta.** Una hora del aeropuerto casi nunca vale 0.30: vale 0.19 o 0.44. Si la simulación pinta la curva tal cual, el cielo será más parejo que el de verdad. Recomiendo que el contrato lleve la media y la variación de la hora (la de la respuesta 2), y que la vista sortee alrededor de la curva.

## Archivos

En `vault/recursos/clima-santo-domingo/nubes/`:

| Archivo | Qué tiene |
|---|---|
| `nubes.py` | El script. Lee `../estaciones/metar_mdsd.csv.gz` y `../animos/dias_animo.csv` y escribe lo demás. |
| `p1_curva_por_animo_y_hora.csv` | La curva: nube baja, total y las dos versiones con capas combinadas, con horas, días y percentiles 10 y 90, por época, ánimo y hora. |
| `p1_curva_sin_dudosos.csv` | La misma curva sin los días dudosos de m-0003. |
| `p1_cargado_contra_tranquilo.csv` | Cargado contra Tranquilo por tramo del día. |
| `p1_horas_lejos_de_lluvia.csv`, `p1_sensibilidad_al_margen.csv` | Cuántas horas deja el margen y cuánto cambian las curvas con otros márgenes. |
| `p2_cuanto_se_aparta_un_dia.csv`, `p2_apartamiento_por_dia.csv`, `p2_variacion_de_una_hora.csv` | Pregunta 2. |
| `p3_aguacero_por_fuerza.csv`, `p3_aguacero_por_epoca_y_fuerza.csv`, `p3_aguacero_por_animo.csv`, `p3_aguacero_por_fuerza_todos.csv`, `p3_conteo_de_episodios.csv`, `p3_margen_hasta_8h.csv` | Pregunta 3 y el margen. |
| `p4_extremos_por_animo.csv`, `p4_extremos_con_y_sin_lluvia.csv`, `p4_extremos_por_hora.csv`, `p4_extremos_por_mes.csv`, `p4_extremos_por_anio.csv`, `p4_cubierto_segun_lluvia.csv` | Pregunta 4. |
