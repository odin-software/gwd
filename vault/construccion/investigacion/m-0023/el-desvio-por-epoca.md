---
tipo: investigacion
encargo: m-0023
fecha: 2026-12-11
trajo: agente hijo de chief-of-staff (Claude Opus)
sesion: chief-of-staff
estado: terminado
---

# m-0023 — El desvío del día, por época

Responde el [[m-0023-el-desvio-del-dia-por-epoca|encargo m-0023]]. Rama `m-0023`, commit `6cb4906`.

## En corto

1. **`temperatura.desvio_del_dia` acepta un número o una tabla por época** (el escalón 2 de [[d-0030-numero-curva-o-variante|D-0030]]). La forma de la regla no cambia.
2. **Un solo número da lo mismo, bit por bit.** Santo Domingo, el mundo inventado y las dos huellas de `TestHuella` del Demo 2 salen iguales, en arm64 y en amd64.
3. **Tucson: invierno 6, primavera y monzón 4.** Las heladas pasan de 2.4–3.0 noches al año a **8.7–9.9**; la estación tiene 10.0. Enero, diciembre y noviembre cuadran; febrero se queda corto (1.1–1.3 contra 1.7).
4. **Nada más se movió en la lluvia** (idéntica). Las medias de máxima y de mínima se mueven 0.1 °C o menos.
5. **El Demo 2 casi mide igual, pero no byte a byte:** `cmd/medir` de 2026 a 2035 cambia dos números en 0.1 (detalle en la sección 4). El aire de abril a septiembre es el mismo; lo que cambia es el calor que las cosas traen de las dos últimas noches de marzo. No se puede evitar con una tabla por época: el invierno de Tucson incluye marzo.

## 1. Cómo se escribe

```json
"desvio_del_dia": 4.0
"desvio_del_dia": {"primavera": 4.0, "monzon": 4.0, "invierno": 6.0}
```

La tabla tiene que traer todas las épocas y ninguna más, y nada negativo. Si no, `Validar` lo dice en español, como las demás.

**Por qué por época y sin paso suave.** Las otras tablas por época de la configuración (la curva, el pegado, el corte por hora) toman el valor de su época, sin mezclar. Lo que se mezcla entre mitades de mes son los números **por mes** (mínimas, máximas, agua). Se siguió esa costumbre: cada mes toma el número de su época.

**Lo que se decidió del cambio de época.** Con arrastre, el desvío de un día suma los sorteos de los días de antes (regla 4, punto 4). Al cambiar de época había dos maneras:

- **A, la que entró:** todos los sorteos que suma un día se miden con el número de la época **de ese día**. Una época que no cambia sale idéntica. El costo es que el 1 de abril el desvío cambia de escala de golpe (de 6 a 4, un tercio menos), sin cambiar de signo ni de racha.
- **B:** cada sorteo con el número de su propio día. No hay salto, pero los primeros ~20 días de abril llevan algo de los sorteos de marzo: el aire de abril cambia y la huella del 2026-04-10 del Demo 2 también.

Se escogió A porque el encargo pide que el Demo 2 mida igual. **El salto casi no se nota:** el 1 de abril la máxima cambia de un día al siguiente 2.33–2.81 °C de media, contra 2.26–2.32 en los 14 días de alrededor. El 1 de octubre, 2.37–2.56 contra 2.36–2.43 (`heladas-m-0023.md`).

## 2. Las heladas

"Helada" es una mínima de 0 °C o menos. Simulación: cinco tramos de 150 años (1900 a 2649), lo más bajo y lo más alto. Estación: GHCN de KTUS 2005–2025.

| | Antes (4 todo el año) | Ahora (invierno 6) | Estación | Normal 1991–2020 |
|---|---|---|---|---|
| Al año | 2.4–3.0 | **8.7–9.9** | 10.0 | 11.7 |
| oct | 0.0 | 0.0 | 0.1 | 0.1 |
| nov | 0.0 | 0.2–0.3 | 0.4 | 1.0 |
| dic | 1.1–1.7 | **3.4–4.4** | 3.6 | 4.8 |
| ene | 1.0–1.2 | **3.4–3.9** | 3.8 | 3.8 |
| feb | 0.1–0.2 | 1.1–1.3 | 1.7 | 1.7 |
| mar | 0.0 | 0.1–0.2 | 0.3 | 0.3 |

**El número 6** se escogió probando cuatro (`heladas-invierno-*.md`):

| Invierno | Heladas al año | ene / feb / dic | Mínima del 5 % más frío, enero |
|---|---|---|---|
| 5.5 | 6.9–7.9 | 2.8–3.2 / 0.7–1.0 / 2.8–3.7 | −1.2 a −0.9 |
| **6** | **8.7–9.9** | **3.4–3.9 / 1.1–1.3 / 3.4–4.4** | **−1.6 a −1.3** |
| 6.5 | 10.4–11.8 | 3.9–4.6 / 1.5–1.8 / 4.0–5.0 | −2.1 a −1.8 |
| 7 | 12.2–13.5 | 4.5–5.2 / 1.8–2.3 / 4.4–5.4 | −2.5 a −2.2 |
| Estación | 10.0 | 3.8 / 1.7 / 3.6 | −1.4 |

Con 6.5 febrero cuadraría, pero diciembre y enero se pasan, y la noche del 5 % más frío de enero queda 0.5 °C más fría que en la estación. 6 cuadra los meses que más pesan. A febrero le falta frío porque su mínima media ya está en la de la estación (6.0–6.2); lo que le falta es la cola, y eso es más del frío tras el frente que del desvío.

**La noche más fría de cada 20 años** (lo más frío de cada bloque de 20 años, en promedio): antes −4.1 a −3.7 °C; ahora **−6.9 a −6.1**; estación 2005–2024, −8.3. La estación es un solo bloque de 20 años, y su noche más fría es la del frío de febrero de 2011: pesa poco como comparación. En la simulación, el bloque más frío de los 35 llega a −8.9.

## 3. Lo demás, mes por mes

De `comparacion-antes.md` contra `comparacion-m-0023.md` (la tabla de m-0021):

- **La lluvia**, entera: idéntica, byte a byte (el desvío no la toca).
- **Máxima y mínima media**, los doce meses: se mueven 0.1 °C o menos. Diciembre: mínima 4.2–4.4 → 4.1–4.4 (normal 4.7, estación 5.1).
- **La mínima del 5 % más frío** mejora en todo el invierno: enero 0.3–0.4 → −1.6 a −1.3 (estación −1.4), diciembre −0.2 a 0.4 → −2.1 a −1.3 (−1.4), marzo 4.7–5.1 → 3.0–3.3 (2.8), octubre 9.5–9.8 → 7.8–8.3 (8.3), noviembre 4.1–4.3 → 2.4–2.7 (2.8).
- **Días con máxima bajo 15 °C:** enero 2.2–2.6 → 4.0–4.5 (estación 4.8), diciembre 3.0–3.8 → 4.8–5.8 (4.9), febrero 1.1–1.4 → 1.6–1.9 (3.3).
- **De diciembre a febrero,** la máxima se aparta de la de su mes 4.11–4.23 °C (antes 3.21–3.35; estación 4.72) y se parece a la de ayer con 0.56–0.57 (antes 0.46–0.48; estación 0.72).
- **Abril a agosto:** iguales. **Septiembre:** la mínima del 5 % más frío pasa de 16.0–16.2 a 15.9–16.2, por la última hora del 30 de septiembre (sección 4).
- **El frío tras el temporal** no cambió (sigue en −1.2 a −1.6 °C la máxima del día siguiente, contra −5.2): no era esto lo que lo arreglaba.

## 4. El Demo 2 y las huellas

| Qué | Antes | Ahora |
|---|---|---|
| Santo Domingo (Demo 1, `cmd/huella`) | `61a2176d…643a` | igual, arm64 y amd64 |
| Mundo inventado | `735480056e…717d` | igual |
| Tucson con el Demo 1 (`cmd/huella -mundo …/tucson.json`) | `c081b645…83f7` | `738acc5b…91b8` (arm64 = amd64; puesta en el LEEME del Demo 1, que todavía decía la de m-0019) |
| Demo 2, `TestHuella` (semanas del 2026-04-10 y del 2026-08-10) | | iguales; pasa en arm64 y amd64 |
| Demo 2, `cmd/huella` (la temporada entera) | `e0e5a64c…1c46` | `115e64d5…5171` (arm64 = amd64) |
| Demo 2, `cmd/medir` 2026–2035 | | **dos números cambian** |

En `cmd/medir`, la grieta tarda 10.4 horas en enfriarse (mediana) en vez de 10.3, y en abril alguien cede 8.3 veces por día en vez de 8.2. Lo demás es igual.

**Por qué.** Día por día (2026 y 2030), el aire de la temporada sale idéntico salvo de las 23:01 a las 23:59 del 30 de septiembre. Esa hora ya se pasaba en línea recta hacia la medianoche del 1 de octubre, que es invierno, y llega a 1–2 °C de diferencia. Lo que cambia en abril es el calor de las cosas: el calor del Demo 2 repasa 144 horas (seis días) hacia atrás (`repaso_horas` en `calor.json`), y los primeros días de abril recuerdan el aire de fines de marzo, desde alrededor del 23, que ya es invierno. Las cosas cambian hasta 1.8 °C el 1 de abril. El 5 de abril la diferencia ya es menor de 0.001 °C, y desde el 10 es cero. Los entes se cambian de sitio distinto unos minutos esos dos o tres días. Lo que `medir` cuenta del 1 y 2 de octubre (para la última tarde) también cambia.

No hay manera de que el Demo 2 mida idéntico con una tabla por época: el invierno de Tucson incluye marzo, y el Demo 2 empieza el 1 de abril con seis días de memoria. Para eso, marzo tendría que quedarse en 4, y así perdería su helada (0.3 en la estación) y su noche del 5 % más frío (2.8). Se haría con una tabla por mes o con otra época para marzo, y las dos cosas son más grandes que lo que se gana. **Recomendación: aceptar el cambio.** Son dos números en 0.1, y las dos semanas que vigila `TestHuella` no cambian.

## Pruebas

- `motor/clima/desvio_test.go`: lee el número y la tabla, y los escribe igual; valida que la tabla traiga todas las épocas, ninguna de más y nada negativo; una tabla con el mismo número en todas las épocas da lo mismo, bit por bit, que el número solo (con y sin arrastre); cambiar el invierno deja las otras épocas idénticas y dobla exacto el desvío de invierno.
- `go vet ./... && go test -count=1 ./...` pasa en `motor/`, `demos/demo-01/sim` y `demos/demo-02/sim`, en arm64 y con `GOARCH=amd64`.

## Archivos

En `vault/recursos/m-0023/`:

| Archivo | Qué es |
|---|---|
| `correr.sh` | Arma `dias` de m-0021 con el motor del repositorio, corre los cinco tramos y escribe las dos comparaciones. `-i 6.5` prueba otro número de invierno en una copia; `RAIZ=` usa el motor de otra carpeta (aquí, el worktree de la rama). |
| `heladas.py` | Heladas por mes y al año, la noche más fría de cada 20 años y el salto al cambiar de época; simulación contra estación |
| `simulacion/heladas-m-0023.md`, `comparacion-m-0023.md` | Con la configuración del commit `6cb4906` |
| `simulacion/heladas-antes.md`, `comparacion-antes.md` | Con la de `main` (4 todo el año), con el mismo motor |
| `simulacion/heladas-invierno-{5.5,6.5,7}.md`, `comparacion-invierno-*.md` | Los otros números que se probaron |

Se rehace con `PY=/ruta/a/python/con/pandas bash vault/recursos/m-0023/correr.sh -n m-0023`.

## Fuentes

1. NOAA NCEI, GHCN diario, USW00023160 (aeropuerto de Tucson), 2005–2025: `vault/recursos/sonora/clima/serie/ghcn_diario_USW00023160.csv` (de m-0014).
2. Normales 1991–2020 de KTUS: noches con 32 °F o menos (las de `comparar.py` de m-0021, de `normales-USW00023160.csv`).
3. [[el-ano-entero-de-tucson|m-0021]], sección 5, y su experimento `vault/recursos/m-0021/simulacion/desvio-del-dia.md`.

## Para `master`

El texto de la regla 4, punto 4 en [[demo-01-reglas-del-clima|Las reglas del clima]] dice "la configuración trae cuánto se corre el sorteo de un día". Ahora puede traer uno por época, y el día que empieza una época el desvío cambia de escala. Si quieres, cámbialo allá; la nota es tuya.
