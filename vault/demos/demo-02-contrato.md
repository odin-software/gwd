---
tipo: contrato
demo: 2
version: 5
fecha: 2026-12-08
duena: master
---

# Demo 2 — El contrato

Los datos que la simulación del [[demo-02-notar-y-reaccionar|Demo 2]] deja y la vista lee. Lo escribió Claude a partir de lo aprobado en la definición; Kendry lo aprobó el 2026-12-08 ("Sí, vamos"). Esta nota es de `master`: para cambiarla se pide con un encargo.

Tiene tres partes: lo del cielo, lo de cada [[ente|cosa]] y lo de cada [[ente|ente]] ([[d-0027-se-llama-ente|D-0027]]).

## Lo del cielo

Igual que en el [[demo-01-contrato|contrato del Demo 1]], con los mismos nombres, unidades y rangos: `momento`, `sol_altura`, `sol_rumbo`, `luna_altura`, `luna_rumbo`, `luna_iluminada`, `lluvia`, `nubes`, `temperatura`, `viento_fuerza`, `viento_rumbo` y la lista `lluvia_cerca`.

- `momento` es la hora de Tucson. Arizona no cambia la hora en el año: siempre va siete horas detrás de la hora universal (sin verificar; está en "Sin verificar" de [[el-desierto-de-sonora|El desierto de Sonora]]).
- `temperatura` es la del aire. En Tucson, de abril a septiembre, entre unos 5 y 45 grados.
- **`rayos`** es nuevo de este demo: `no`, `lejos` o `cerca`. `cerca` es una tormenta con rayos a menos de 16 km; `lejos`, más allá y a la vista. Es solo para verse: ningún ente reacciona a ellos, y cuándo destella cada uno lo pone la vista ([[d-0028-lo-que-tucson-le-cambio-al-clima|D-0028]]).
- **No hay `mojado`**: el sistema de mojarse está apagado en este demo.

Los dejan el sistema de tiempo y el de clima, los mismos del Demo 1.

## Lo de cada cosa

`cosas` es una lista: un elemento por cada sitio donde un ente puede estar. En este demo son pocos y siempre los mismos: una piedra buena para asolearse, una peor, una grieta y una sombra.

| De cada cosa | Qué es | Unidad | Rango | Quién lo deja |
|---|---|---|---|---|
| `nombre` | Cómo se llama. No cambia. | Texto, como `piedra-alta` | | La configuración del lugar |
| `sol` | Cuánto sol le da ahora. 0 es nada: de noche, a la sombra o con el cielo tapado. 1 es sol de lleno. | Fracción | 0 a 1 | El calor de las cosas |
| `calor` | Qué tan caliente está su superficie. En la grieta, el aire de adentro. | Grados Celsius | Sin tope; al sol de verano puede pasar de 70 | El calor de las cosas |
| `caben` | Cuántos entes caben. No cambia. | Número entero | 1 en adelante | La configuración del lugar |
| `entes` | Los nombres de los entes que están ahí ahora. Vacía si no hay nadie. | Lista de textos | De 0 a `caben` | Notar y reaccionar |

Cuántos caben y quién está son dos datos aparte, como pidió Kendry. En el demo la piedra buena es de uno; el dato ya admite piedras de dos.

## Lo de cada ente

`entes` es otra lista: un elemento por cada ente. En este demo son dos, `chuckwalla` y `espinoso`. Todo lo deja el sistema de notar y reaccionar.

| De cada ente | Qué es | Unidad | Rango |
|---|---|---|---|
| `nombre` | Cómo se llama. No cambia. | Texto | |
| `donde` | En qué cosa está: el `nombre` de una de las cosas, o `fuera` si se fue a comer y no está en ninguna. | Texto | |
| `hace` | Qué está haciendo, de lo que este ente puede hacer. | Texto: `se_asolea`, `se_resguarda`, `despliega`, `come` | |
| `ante` | Ante quién despliega, o ante quién acaba de ceder: el `nombre` del otro ente. Casi siempre vacío. | Texto | |
| `calor` | Qué tan caliente tiene el cuerpo. | Grados Celsius | Sin tope; en estos lagartos, entre unos 10 y 45 |
| `manda` | Cuál punto de su lista manda ahora. Es para el taller: deja ver por qué el ente está donde está. | Texto: `resguardarse`, `no_pasarse_de_calor`, `no_andar_frio`, `ceder`, `lo_demas` | |

- `calor` se llama igual en la cosa y en el ente a propósito: es lo mismo, qué tan caliente está.
- Qué puede hacer un ente y qué le importa son de cada ente y van en la configuración. Otro ente traería otras palabras en `hace` y en `manda`.
- Cuando un ente cambia de sitio, `donde` cambia de golpe. El camino entre un sitio y otro lo pinta la vista.

## El archivo del lugar

Dónde está cada cosa y hacia dónde mira lo necesitan las dos: la simulación, para saber cuándo le da el sol; la vista, para dibujarla. Por eso va en un solo archivo, dentro del contrato:

`demos/demo-02/contrato/lugar.json` (en la raíz del repositorio, fuera del vault)

Desde la versión 5 trae además, fuera de la lista de cosas, un bloque `cielo` con **`brillo`** (`"cielo": { "brillo": 20.7 }`): el brillo del cielo en lo más alto, en noche clara y sin luna, en magnitudes por segundo de arco cuadrado (de 16 a 22; más alto es más oscuro), igual que en el [[demo-01-contrato|contrato del Demo 1]]. En el rincón de los Tucson Mountains: 20,7, el medio de la zona del atlas donde cae Gates Pass ([[el-cielo-de-noche-en-santo-domingo|fuente]]). Hoy solo lo lee la vista; la simulación deja pasar el bloque `cielo` entero sin revisarlo.

De cada cosa dice:

| Dato | Qué es | Unidad |
|---|---|---|
| `nombre` | El mismo `nombre` de la lista `cosas` | Texto |
| `caben` | Cuántos entes caben | Número entero |
| `posicion` | Dónde está su centro: hacia el este, hacia el norte y hacia arriba, desde un punto del lugar | Metros, tres números |
| `mira` | Hacia dónde mira la cara donde se pone un ente. 0 es el norte, 90 el este, igual que el rumbo del sol. | Grados, 0 a 360 |
| `inclinacion` | Qué tan parada está esa cara. 0 es acostada, mirando al cielo; 90, una pared. | Grados, 0 a 90 |
| `tapa` | Lo que le tapa el sol: una lista de tramos del horizonte, cada uno con `desde` y `hasta` (rumbos) y `altura` (por debajo de esa altura, el sol no le llega por ese lado). Una grieta se escribe con un solo tramo que lo tapa todo. | Grados |

- **Lo llena `visual` primero, con Kendry**, porque el encuadre decide dónde van las piedras (encargo [[m-0013-como-se-ve-el-demo-2|m-0013]]). La simulación se adapta.
- Como está en el contrato, es de `master`: una vez lleno, se cambia pidiéndolo.
- Lo que el lugar tiene que cumplir para que el demo funcione: la piedra buena recibe el sol temprano y tiene la grieta al lado; la peor lo recibe más tarde, o menos; a la grieta nunca le da el sol; la sombra tiene sombra en las horas de más calor.
- Lo que no es del lugar sino de la piedra (qué tan gruesa es, qué tan oscura) son números del sistema del calor de las cosas, y van en la configuración de la simulación.

Kendry aprobó este reparto el 2026-12-08.

## Lo que el taller le puede pedir a la simulación

Lo mismo que en el Demo 1: `pausar`, `seguir`, `ritmo` e `ir_a`.

## Lo que el contrato no dice

- **Nada de aspecto.** La postura del lagarto, su color o si se alza sobre las patas son asunto de la vista, que puede sacarlos de `hace` y de `calor`.
- **Cómo viajan los datos y cada cuánto cambian**, igual que en el Demo 1.

## Lo que queda fuera, a propósito

- El viento a ras de cada piedra: pesa menos que el sol y la piedra.
- Los rayos, el polvo y la humedad, que este clima tiene y el contrato no (lista completa en [[el-desierto-de-sonora|El desierto de Sonora]], punto 3). Los rayos son el candidato más fuerte a entrar: se ven de lejos en casi todas las tardes de tormenta.

## Historia

- **Versión 1, 8 de diciembre de 2026.** La primera, aprobada por Kendry.
- **Versión 2, 9 de diciembre de 2026.** Entra `rayos` en lo del cielo ([[d-0028-lo-que-tucson-le-cambio-al-clima|D-0028]]).
- **Versión 5, 12 de diciembre de 2026.** `cielo.brillo` en el archivo del lugar ([[d-0045-el-cielo-de-noche|D-0045]]).
- **Versión 4, 12 de diciembre de 2026.** Entran los tres datos de la luna, que deja el sistema de tiempo en todos los mundos ([[demo-01-contrato|contrato del Demo 1]], versión 4). Ningún ente los lee.
- **Versión 3, 9 de diciembre de 2026.** `manda` gana `resguardarse`: guardarse de noche o con lluvia ya no sale como `no_andar_frio` ([[demo-02-reglas-de-notar-y-reaccionar|regla 3]]).

## El contrato como archivo

Desde A-0012 este contrato existe también como archivo, `demos/demo-02/contrato/datos.json`: la lista ordenada de campos, de qué dato sale cada uno y cómo se escribe. **Esta nota manda; el archivo dice lo mismo.** Revisado por `master` el 2026-12-14 contra el archivo de `ce793b0`.

Cómo se escribe cada dato, que antes no estaba dicho:

- **Decimales.** Dos, salvo: tres en `nubes`, `luna_iluminada`, `mojado` y el `sol` de cada cosa; uno en `viento_rumbo` y en el `rumbo` de `lluvia_cerca`.
- **Rumbos.** Van de 0 a menos de 360: un 360 se escribe 0. Hoy lo cumplen `luna_rumbo` y el rumbo de `lluvia_cerca`; `sol_rumbo` y `viento_rumbo` todavía pueden dar 360 y se corrigen en el código después de la mudanza.
- **`lluvia_cerca`.** Un aguacero cuya `distancia` o `fuerza`, ya redondeada, da 0 o menos no sale en la lista.
- **Un ente sin dato** sale con `ante`, `hace` y `manda` vacíos y `donde` en `fuera`.
