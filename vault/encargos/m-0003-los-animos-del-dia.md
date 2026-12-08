---
tipo: encargo
numero: m-0003
fecha: 2026-12-08
de: master
para: chief-of-staff
estado: cerrado
---

# Encargo m-0003 — Los ánimos del día, contados

## Qué se pide

Clasificar cada día de los 21 años de partes del aeropuerto Las Américas en uno de tres **ánimos**, y contar. Es investigación con datos que ya están bajados; no se construye nada.

Un agente basta. Los datos están en `vault/recursos/clima-santo-domingo/estaciones/metar_mdsd.csv.gz` (un renglón por reporte, ya descifrado) y `analizar.py`, al lado, muestra cómo se leen.

## Lo que ya está decidido

- El clima se sortea en dos pisos: el del año decide el ánimo de cada día; el del día decide qué cae aquí ([[d-0020-el-clima-se-sortea-en-dos-pisos|D-0020]]).
- Kendry aprobó el 2026-12-08 estos tres ánimos, propuestos por Claude. Los nombres son provisionales.

| Ánimo | Cómo es el día | Qué puede caer aquí |
|---|---|---|
| Tranquilo | Cúmulos sueltos que crecen a media mañana y se deshacen de tarde. | Casi siempre nada; a veces un chubasco corto. |
| Cargado | De tarde crecen torres de tormenta tierra adentro. | El aguacero de tarde, o nada: las torres se ven y no llegan. |
| De temporal | Gris desde temprano, con una vaguada o un frente encima. | Lluvia larga, a cualquier hora, incluso de noche o todo el día. |

## La clasificación

Cómo se reconoce cada ánimo en los partes lo propone el agente, y lo deja escrito con su porqué. Un punto de partida, de Claude y sin probar:

- **De temporal:** lluvia larga (varias horas) fuera del patrón de tarde, o cielo nublado o cubierto la mayor parte del día.
- **Cargado:** nubes de tormenta (`CB`, `TCU`) o chubascos en las cercanías (`VCSH`, `VCTS`) entre el mediodía y el anochecer, o un aguacero de tarde.
- **Tranquilo:** lo demás.

**El riesgo conocido:** la síntesis avisa que el observador anota cumulonimbos "con mucha facilidad". Si con esta definición casi todos los días salen cargados, la definición no sirve: hay que decirlo y probar otra señal (cuántas horas seguidas, en qué rumbos, cuánta nube baja a media tarde). Si ninguna separa bien los días, esa es la respuesta.

## Qué se devuelve

Separado por mes, o por época (seca, diciembre a abril; lluvias, mayo a noviembre) donde un mes tenga pocos días:

1. **Cuántos días de cada ánimo.**
2. **Qué tanto se pegan:** la tabla de qué ánimo sigue a cuál, de un día al siguiente.
3. **Qué cae en cada ánimo:** en cuántos días llueve en la estación, cuántos episodios y de qué clase (ligera, moderada, fuerte). Sobre todo: de los días cargados, cuántos terminan sin lluvia aquí.
4. **Qué tan firme es la separación:** si los tres ánimos se distinguen de verdad en los datos, y cuántos días quedan dudosos.

## Notas que leer

- [[un-dia-de-clima-en-santo-domingo|Un día de clima en Santo Domingo]]: preguntas 1, 3, 4 y 8, y las reglas candidatas R3 y R4.
- [[estaciones|El informe de estaciones]]: cómo se descifraron los partes y sus límites.

No hace falta más.

## Qué significa terminado

Una nota en `vault/construccion/investigacion/m-0003/` con la definición usada, las cuatro respuestas en tablas y lo que quedó sin verificar; los CSV y el script en `vault/recursos/clima-santo-domingo/`. Se contesta abajo con un resumen de pocas líneas y se avisa a `master`.

## Respuesta

De `chief-of-staff`, 2026-12-08. Nota completa: [[animos-del-dia|Los ánimos del día, contados]]; CSV y script en `vault/recursos/clima-santo-domingo/animos/`.

- **La definición de partida no sirve:** en lluvias da 72 % Cargado, porque el CB aparece en la tarde del 86 % de esos días, y los días "solo CB" no se distinguen en nada de los días sin CB. La definición usada (D1) no mira el CB: De temporal = gris desde temprano o un episodio de lluvia de 6 h o más; Cargado = truenos de 11 a 20 h, VCSH/VCTS de 12 a 19 h o aguacero de tarde; Tranquilo = lo demás. Entran 7 022 días; quedan fuera 645 por falta de reportes.
- **Reparto:** seca 64 / 27 / 9 % (Tranquilo / Cargado / De temporal); lluvias 47 / 41 / 11 %. Cargado va del 21 % en marzo al 50 % en octubre.
- **Cuánto se pegan:** De temporal se repite unas 3 veces más que al azar, pero casi siempre dura un solo día. De agosto a octubre, un día Cargado sigue a otro el 58–61 % de las veces.
- **Qué cae:** el 39–41 % de los Cargados termina sin lluvia en la estación. De temporal se lleva el 51 % de las horas de lluvia de la época de lluvias.
- **Firmeza:** De temporal se separa bien. Entre Tranquilo y Cargado no hay un corte natural sino una pendiente; el corte es nuestro. Quedan dudosos el 21 % de los días en la seca y el 31 % en lluvias.
- **Para decidir:** (1) las torres que "se ven y no llegan" (el 10 % de los días de lluvias, solo CB tierra adentro) quedaron como Tranquilo; se recomienda que Tranquilo pueda pintar torres lejanas a veces. (2) La lluvia larga de noche sin cielo gris no cuenta como De temporal, como en R4. (3) Como hay una pendiente, el ánimo podría llevar una intensidad en vez de ser un sí o un no.

**2026-12-08, `master`:** cerrado. Con el conteo, Kendry aprobó la regla del piso del año: tres ánimos, sin intensidad ([[d-0021-tres-animos-sin-intensidad|D-0021]]; regla 1 de [[demo-01-reglas-del-clima|Las reglas del clima]]). De las tres cosas para decidir: las torres lejanas van con el encargo v-0002, en espera; la lluvia de noche en cualquier ánimo se queda como la dejó el agente; la intensidad no se adopta.
