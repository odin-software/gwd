---
tipo: contrato
demo: 1
version: 5
fecha: 2026-11-29
duena: master
---

# Demo 1 — El contrato

Los datos que la simulación del [[demo-01-tiempo-y-clima|Demo 1]] deja en el lugar común, y que la vista lee. Es lo único que la simulación y la vista necesitan saber la una de la otra ([[d-0014-como-cooperan-las-sesiones|D-0014]]).

Esta nota es de `master`. Si a la vista le falta un dato, o a la simulación le sobra uno, se pide el cambio con un encargo. Descubrir qué falta y qué sobra es parte de lo que este demo quiere enseñar.

## Los datos

Desde la versión 4 hay además tres valores de la luna. Antes de eso, en cada momento existen estos nueve valores: los seis datos de la definición (el sol y el viento traen dos valores cada uno) y `mojado`, agregado en la versión 2. Desde la versión 3 hay además una lista, `lluvia_cerca`, que va aparte, más abajo.

| Nombre | Qué es | Unidad | Rango |
|---|---|---|---|
| `momento` | La fecha y la hora en Santo Domingo | Fecha y hora local, como `2026-08-15T15:40` | Cualquiera |
| `sol_altura` | Qué tan alto está el sol sobre el horizonte. Negativo es de noche. | Grados | −90 a 90 |
| `sol_rumbo` | Hacia dónde está el sol. 0 es el norte, 90 el este, 180 el sur, 270 el oeste. | Grados | 0 a 360 |
| `luna_altura` | Qué tan alta está la luna sobre el horizonte. Negativo es que no ha salido. | Grados | −90 a 90 |
| `luna_rumbo` | Hacia dónde está la luna, igual que el rumbo del sol | Grados | 0 a 360 |
| `luna_iluminada` | Qué parte de la cara de la luna se ve iluminada. 0 es luna nueva; 1, llena. | Fracción | 0 a 1 |
| `lluvia` | Con qué fuerza llueve ahora. Cero es que no llueve. | Milímetros por hora | 0 en adelante |
| `nubes` | Qué parte del cielo está cubierta por nube baja y media, la que se ve como nube; los cirros altos no cuentan. 0 es despejado; 1, cubierto del todo. | Fracción | 0 a 1 |
| `temperatura` | Los grados que hace | Grados Celsius | Sin tope; en Santo Domingo, entre unos 18 y 36 |
| `viento_fuerza` | Qué tan fuerte sopla. Cero es calma. | Kilómetros por hora | 0 en adelante |
| `viento_rumbo` | De dónde viene el viento, igual que el rumbo del sol | Grados | 0 a 360 |
| `mojado` | Qué tan mojado está el lugar: la azotea y lo que la rodea a la intemperie. 0 es seco; 1, empapado. | Fracción | 0 a 1 |

Santo Domingo no cambia la hora en el año: siempre va cuatro horas detrás de la hora universal.

La luna sale solo de la fecha, la hora y el lugar, igual que el sol; el clima no la toca. Hacia qué lado mira la parte iluminada no va en el contrato: mira hacia donde está el sol, y la vista lo saca de las dos posiciones. Las estrellas no van en el contrato: ningún sistema las lee, y la vista las calcula.

Quién deja qué: el sistema de tiempo deja `momento`, `sol_altura`, `sol_rumbo` y los tres de la luna. El de clima deja `lluvia`, `nubes`, `temperatura` y los dos del viento. El de mojarse deja `mojado` ([[d-0019-mojado-es-un-dato-de-cada-cosa|D-0019]]).

### La lluvia que se ve y no cae aquí

Agregado en la versión 3 ([[d-0024-los-aguaceros-son-de-la-zona|D-0024]]). `lluvia_cerca` es una lista: un elemento por cada aguacero que está lloviendo a la vista y no sobre el lugar. Casi siempre está vacía. La deja el sistema de clima.

| De cada aguacero | Qué es | Unidad | Rango |
|---|---|---|---|
| `rumbo` | Hacia dónde está, igual que el rumbo del sol | Grados | 0 a 360 |
| `distancia` | Qué tan lejos está del lugar | Kilómetros | Más de 0, hasta donde se ve |
| `fuerza` | Con qué fuerza llueve allá | Milímetros por hora | Más de 0 |

- Un aguacero que viene hacia aquí aparece en la lista mientras se acerca. Cuando llega, sale de la lista y pasa a ser `lluvia`. Cuando deja de caer aquí, vuelve a la lista mientras se aleja.
- La lista dice lo que hay en todas las direcciones. Qué cae dentro del cuadro lo sabe la vista.
- No dice el tamaño del aguacero ni su nube; eso es aspecto, hasta que haga falta.

`mojado` es un dato del lugar, no del cielo. Sigue alto un rato después de que escampa y baja con el sol, el viento y las horas. En el Demo 1 hay un solo valor para todo lo que se ve.

## Lo que el taller le puede pedir a la simulación

Agregado el 29 de noviembre de 2026. Un demo es un taller y ahí se puede tocar ([[d-0009-un-demo-es-un-taller|D-0009]]); la definición del demo dice que se puede adelantar el tiempo y saltar a una fecha. Estas órdenes van de la vista a la simulación, al revés que los datos.

| Orden | Qué hace |
|---|---|
| `pausar` y `seguir` | Detiene el tiempo y lo reanuda |
| `ritmo` | Fija cuántas veces más rápido que el tiempo real corre. 1 es la hora real de Santo Domingo. |
| `ir_a` | Salta a un momento: una fecha y una hora |

Solo existen en el taller. En un mundo, quien mira nunca interviene ([[d-0003-quien-mira-nunca-interviene|D-0003]]).

Una pregunta que `ir_a` deja abierta para las reglas del clima: si alguien salta al 15 de agosto, vuelve a hoy y salta otra vez al 15 de agosto, ¿ve el mismo día? Para que lo que se ve sea verdad, debería.

## Lo que el contrato no dice

- **Cómo viajan los datos** de la simulación a la vista. La vista es una página web ([[d-0015-el-demo-1-se-ve-en-una-pagina-web|D-0015]]); la simulación es un servidor en Go ([[d-0023-la-simulacion-se-escribe-en-go|D-0023]]), y cómo le llegan lo resuelve `chief-of-staff` respetando esta tabla.
- **Cada cuánto cambian.** La simulación decide su paso. La vista no debe suponer uno.
- **Nada de aspecto.** Qué color tiene el cielo con el sol a diez grados es asunto de la vista.

## Una guía para leer la lluvia

Las clases de la Organización Meteorológica Mundial, en milímetros por hora:

| Clase | Fuerza |
|---|---|
| Ligera | Menos de 2.5 |
| Moderada | De 2.5 a 10 |
| Fuerte | De 10 a 50 |
| Violenta | Más de 50 |

Fuente: la guía de instrumentos y métodos de observación de la OMM (WMO-No. 8, volumen I, capítulo 14, edición de 2018). La verificó la investigación del encargo m-0002, que guardó el documento; está en [[literatura|su informe]], en la pregunta 2, junto con una descripción de cómo se ve cada clase.

La primera versión de esta guía decía "fuerte a más de unos 7.5", de memoria. Ese número es la frontera que usa Estados Unidos, no la de la OMM. Se usa la de la OMM porque su clase "fuerte" llega hasta 50 y deja lugar al aguacero tropical.

## El archivo del lugar

Agregado en la versión 5 ([[d-0045-el-cielo-de-noche|D-0045]]). Lo que el lugar tiene de fijo y la vista necesita va en un archivo dentro del contrato, igual que en el Demo 2:

`demos/demo-01/contrato/lugar.json` (en la raíz del repositorio, fuera del vault)

| Dato | Qué es | Unidad | Rango |
|---|---|---|---|
| `cielo.brillo` | El brillo del cielo en lo más alto, en noche clara y sin luna. Es el resplandor del lugar. Más alto es más oscuro: así lo miden los astrónomos. | Magnitudes por segundo de arco cuadrado | 16 a 22 |

En el archivo va dentro de un bloque `cielo`: `"cielo": { "brillo": 17.3 }`. El bloque se llama por lo que es y no por quién lo lee; la simulación lo deja pasar entero sin revisarlo, así un dato nuevo del cielo no obliga a tocarla (recomendación de `arquitecto`, con el nombre cambiado por `master`).

Santo Domingo: 17,3. Es un valor de trabajo, sin medición hecha en la ciudad ([[el-cielo-de-noche-en-santo-domingo|El cielo de noche en Santo Domingo]]).

De él saca la vista hasta qué estrella se ve y el color del cielo. Lo que la luna y las nubes le cambian lo pone la vista. Ningún sistema lo lee.

## Un día de ejemplo

Para que la vista se pueda probar sin esperar a la simulación hay un día grabado, el 15 de agosto, con un valor cada diez minutos:

`demos/demo-01/contrato/dia-de-ejemplo.csv` (en la raíz del repositorio, fuera del vault)

**No es un resultado de la simulación.** El sol está calculado con las fórmulas de NOAA para la posición de la estación. Lo demás lo escribió Claude a mano para tener algo que pintar: una mañana despejada, nubes que se cargan hacia la tarde, un aguacero de 15:20 a 16:10 y un viento del este-noreste. La temperatura va de 24.3 a 32.3, que son los promedios de agosto. Sirve para probar la vista, no para juzgar si el clima es creíble.

La lluvia de cerca de ese día va en un archivo aparte, al lado: `dia-de-ejemplo-lluvia-cerca.csv`, con un renglón por aguacero y momento (`momento`, `rumbo`, `distancia`, `fuerza`); un momento sin renglones tiene la lista vacía. También escrito a mano: el aguacero de las 15:20 se ve venir desde las 13:50 por el norte-noreste y se aleja hacia el suroeste hasta las 17:00, y otro llueve al noroeste, a más de 20 km, de 14:20 a 15:40, y nunca llega.

La columna `mojado` también está escrita a mano, con una cuenta provisional: sube con la lluvia y baja más rápido con el sol alto que de noche. No es la regla del sistema, que está por definir.

## Historia

- **Versión 1, 29 de noviembre de 2026.** La primera.
- El mismo día se agregaron las órdenes del taller, después de que se escogió el medio de la vista.
- El mismo día se corrigió la guía de la lluvia con las clases verificadas de la OMM. Los datos del contrato no cambiaron.
- **Aclaración del 8 de diciembre de 2026, sin cambiar de versión.** `nubes` cuenta la nube baja y media; los cirros quedan fuera por ahora (regla 3 de [[demo-01-reglas-del-clima|Las reglas del clima]]).
- **Versión 3, 8 de diciembre de 2026.** Se agregó `lluvia_cerca`, pedida por `visual` en el encargo [[v-0003-la-lluvia-de-lejos|v-0003]] ([[d-0024-los-aguaceros-son-de-la-zona|D-0024]]). El día de ejemplo ganó un archivo para ella.
- **Versión 5, 12 de diciembre de 2026.** Nace el archivo del lugar, con `cielo.brillo`, pedido por `visual` ([[d-0045-el-cielo-de-noche|D-0045]]).
- **Versión 4, 12 de diciembre de 2026.** Se agregaron `luna_altura`, `luna_rumbo` y `luna_iluminada`, pedidas por `visual` en el encargo [[v-0006-el-cielo-de-noche-de-verdad|v-0006]] con el sí de Kendry. Las deja el sistema de tiempo.
- El día de ejemplo ganó las tres columnas de la luna el mismo 12 de diciembre. A diferencia del resto, no están escritas a mano: son las que da la simulación para esa fecha.
- **Versión 2, 8 de diciembre de 2026.** Se agregó `mojado`, que deja el sistema de mojarse ([[d-0019-mojado-es-un-dato-de-cada-cosa|D-0019]]). El día de ejemplo ganó esa columna. La pregunta de `ir_a` quedó contestada en [[d-0020-el-clima-se-sortea-en-dos-pisos|D-0020]]: sí, ve el mismo día.

## El contrato como archivo

Desde A-0012 este contrato existe también como archivo, `demos/demo-01/contrato/datos.json`: la lista ordenada de campos, de qué dato sale cada uno y cómo se escribe. **Esta nota manda; el archivo dice lo mismo.** Revisado por `master` el 2026-12-14 contra el archivo de `ce793b0`.

Cómo se escribe cada dato, que antes no estaba dicho:

- **Decimales.** Dos, salvo: tres en `nubes`, `luna_iluminada`, `mojado`; uno en `viento_rumbo` y en el `rumbo` de `lluvia_cerca`.
- **Rumbos.** Van de 0 a menos de 360: un 360 se escribe 0. Hoy lo cumplen `luna_rumbo` y el rumbo de `lluvia_cerca`; `sol_rumbo` y `viento_rumbo` todavía pueden dar 360 y se corrigen en el código después de la mudanza.
- **`lluvia_cerca`.** Un aguacero cuya `distancia` o `fuerza`, ya redondeada, da 0 o menos no sale en la lista.
- **`rayos`.** Sale al final, y solo si el mundo trae rayos. Santo Domingo no los trae, así que aquí no sale. Es el mismo dato del Demo 2.
- **`mojado`** va de 0 a 1. Hoy el código lo redondea sin acotarlo; se acota después de la mudanza.
