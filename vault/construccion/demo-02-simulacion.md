---
tipo: construccion
encargo: m-0017
fecha: 2026-12-09
trajo: agente hijo de chief-of-staff (Claude Opus), en su worktree
sesion: chief-of-staff
estado: terminado, falta revisión
---

# m-0017 — La simulación del Demo 2

Responde el [[m-0017-construir-el-demo-2|encargo m-0017]]. Construye el [[demo-02-notar-y-reaccionar|Demo 2]] según [[demo-02-reglas-del-calor-de-las-cosas|las reglas del calor de las cosas]] y [[demo-02-reglas-de-notar-y-reaccionar|las de notar y reaccionar]], y deja los datos del [[demo-02-contrato|contrato]], versión 2. Primero lo que se hizo; después, cómo salió contra lo pedido; al final, lo que hay que decidir con Kendry.

Commit `d60b256` (rama del worktree, sobre `main` en `5b21c20`, con m-0016 ya dentro). El código está en `demos/demo-02/sim/`; cómo se usa, en su `LEEME.md`.

## En corto

1. **Corre y deja el contrato completo:** lo del cielo (con `rayos` de m-0016), `cosas` y `entes`, con sus nombres, unidades y rangos, por `/estado`, `/flujo` y cuatro CSV de un día entero. Servidor en el 8127, solo en 127.0.0.1 y Tailscale.
2. **El calor de las cosas** sale casi como pide la nota: la piedra peor, de lleno; la piedra buena queda un poco por debajo (19.4 °C sobre el aire contra 20 a 30) y tarda de más en enfriarse (12.7 h contra 9 a 11). La sombra queda pegada al aire y la grieta se mueve un tercio de lo que se mueve el aire.
3. **Notar y reaccionar** da la mañana fresca casi todos los días: el chico tiene la piedra buena en el 98 % de las mañanas, y el grande se la quita. Pero **llega primero el chico, no el grande**, y **la mañana caliente casi no sale**: los dos vienen de cómo leí "una piedra al sol que le sirva". Con la otra lectura el grande llega primero siempre (probado, abajo). Es para decidir.
4. **El espinoso pasa de su máximo** (38 °C) en uno de cada cien días, siempre en las olas de calor de julio. No es un error de cuentas: la grieta misma pasa de 38 (llega a 40.2). El chuckwalla nunca pasa de 42.
5. **El grande va y viene** entre la piedra y la grieta unas 60 veces al día: la lista, leída tal cual, lo manda al sol cuando baja de 34, no de 36.

## Lo que se construyó

| Parte | Qué hace |
|---|---|
| `calor/` | El calor de las cosas, reglas 1 a 4. Lee el sol, las nubes, la lluvia y el aire de la pizarra; deja `sol` y `calor` de cada cosa. No sabe que hay entes. |
| `notar/` | Notar y reaccionar, reglas 1 a 6. Lee lo que deja el calor de las cosas por su nombre en la pizarra; deja `donde`, `hace`, `ante`, `calor` y `manda` de cada ente. |
| `nombres/` | Los nombres de los datos en la pizarra: lo único que comparten los dos sistemas ([[d-0019-mojado-es-un-dato-de-cada-cosa|D-0019]]). |
| `tender/` | El mecanismo común de la piedra y el cuerpo: acercarse a un valor, "dos tercios del camino en tanto tiempo". |
| `armar/`, `servidor/`, `cmd/` | El mundo con sus cuatro sistemas, el HTTP, y las herramientas: `sim`, `medir`, `huella`, `dia`. |
| `config/` | `demo.json` (rutas, meses, roles para medir), `calor.json` y `entes.json`. En `config/pruebas/` hay otro lugar con tres entes inventados y otras palabras, que las pruebas corren sin tocar el código ([[d-0022-la-forma-es-del-sistema-los-numeros-del-mundo|D-0022]]). |

El código no dice "lagarto", "chuckwalla", "piedra buena" ni "grieta": todo eso está en la configuración. Los cuatro tipos de punto de la lista (`no_pasarse_de_calor`, `no_andar_frio`, `ceder`, `lo_demas`, más `resguardarse`) son la forma; su orden, sus números y la palabra que se ve en `manda` son de cada ente.

### Saltar da lo mismo que llegar ([[d-0020-el-clima-se-sortea-en-dos-pisos|D-0020]])

- **Las cosas** tienen memoria. Se resuelven como lo mojado del Demo 1: se repasan minuto a minuto desde un ancla que depende solo del instante (cada 72 h, al menos 144 h antes), empezando a la temperatura del aire. Con 144 h, lo inventado al empezar queda en menos de una diezmilésima en la grieta, la más lenta.
- **Los entes** tienen dónde están, su calor, si están comiendo y a quién cedieron. Eso no se olvida solo, así que hace falta un momento en que su estado se sepa sin repasar nada. Ese momento es **las 3 de la madrugada**: de noche la lista los manda al resguardo, y a esa hora llevan horas ahí. El día de los entes se repasa siempre desde las 3, con los dos en la grieta y el cuerpo al calor de la grieta. El cuerpo se repasa además hasta tres horas antes de las 3, para que lleve el mismo pequeño atraso que traería de la noche. Desde ahí, cada 10 segundos, cada ente nota y decide. Los sorteos (cuánto tarda comiendo) salen de la semilla, el ente y el instante.
- **Pruebas:** llegar paso a paso (de 37 s, cruzando las 3) y saltar dan lo mismo, bit por bit, en dos días y con los dos lugares. Volver atrás y volver a pedir da lo mismo. Y, día por día en tres temporadas, justo antes de las 3 los entes ya están en la grieta y el cuerpo no salta más de una millonésima de grado. O sea, el reinicio no se nota.
- **Por qué 10 segundos:** el chico llega a dos tercios en 4 minutos. Con pasos de un minuto, sobre una piedra a 70 °C, subiría 8 °C entre un paso y otro y pasaría de su máximo solo por la cuenta. Con 10 s sube como mucho 1.8 °C.

### Que dé lo mismo en cualquier máquina

Igual que el Demo 1: cada producto que se suma va en `float64(...)`, los ángulos salen de `cuentas`, y la exponencial (para "dos tercios en tanto") es propia (`tender.Exp`), no la de `math`. Huella de la temporada 2026 cada 10 minutos (`go run ./cmd/huella`), **igual en darwin/arm64 y darwin/amd64 (Rosetta)**:

- exacta: `4df296853d52556bea0befb8eabaa41325ec51d079bd73deb6032ee342cbbb94`
- redondeada: `2e4e51ca3af565c982732a6354e233d9885d839e4abd0739cfded688f03287cc`

Las pruebas guardan además la huella de una semana de abril y una de agosto de 2026. No se probó en linux/amd64.

## Cómo se comparte el código con el Demo 1 (para `arquitecto`)

Lo escogido es lo más chico y lo más fácil de deshacer: en `demos/demo-02/sim/go.mod`, `replace gwd/demo-01/sim => ../../demo-01/sim`. El Demo 2 importa del Demo 1 la pizarra (`comun`), `tiempo`, `clima`, `azar`, `cuentas`, `mundo` (el que corre los sistemas en orden y `LeerJSON`) y el reloj del taller. No se tocó nada de `demos/demo-01/`, y la configuración de Tucson se lee de `demos/demo-01/sim/config/tucson.json`. Por eso m-0016 entró solo al compilar.

Lo que tiene de malo:

- El Demo 2 depende de la carpeta de otro demo: si el Demo 1 cambia algo para sí, el Demo 2 cambia también.
- El HTTP del Demo 1 está atado a su contrato, así que las guardias de Host y Origin quedaron repetidas en el servidor del Demo 2.
- La pizarra solo guarda números, así que dónde está un ente o qué hace va como número de orden con una traducción aparte.

Las otras opciones, sin escoger:

- Un `go.work` en `demos/`: lo mismo con otra forma.
- Sacar a un módulo común (por ejemplo `motor/`) la pizarra, el tiempo, el clima, `azar`, `cuentas`, el reloj y las guardias. Así cada demo quedaría como su configuración, sus sistemas nuevos y su contrato. Es mover código del Demo 1.
- Copiar: descartado, porque se separaría de m-0016 y de lo que venga.

## Cómo salió, contra lo que piden las notas

Dos tramos de 20 temporadas, abril a septiembre (3660 días cada uno), una muestra por minuto: [[tucson-2026-2045|2026 a 2045]] y [[tucson-2200-2219|2200 a 2219]], en `vault/recursos/simulacion-m-0017/` (`correr.sh` los rehace). Dan lo mismo a la décima, así que abajo va el primero.

### El calor de las cosas, en días despejados

| Qué | Pide la nota | Sale (mediana, y del 10 al 90 %) | |
|---|---|---|---|
| Piedra buena sobre el aire en su pico | 20 a 30 °C | 19.4 (17.3 a 20.4) | un poco bajo |
| Piedra peor sobre el aire en su pico | 20 a 30 °C | 21.8 (19.3 a 23.1) | sí |
| Hora del pico, piedra buena | 14 a 16 | 14.1 (13.8 a 14.3); el 72 % de los días entre 14 y 16 | sí |
| Hora del pico, piedra peor | 14 a 16 | 16.2 (15.8 a 16.4); el 24 % entre 14 y 16 | en el borde |
| Horas para enfriarse, piedra buena | 9 a 11 | 12.7 (11.8 a 13.2) | de más |
| Horas para enfriarse, piedra peor | 9 a 11 | 10.9 (10.3 a 11.3) | sí |
| Sombra sobre el aire, de 14 a 16 | cerca del aire | 0.5 (−1.4 a 2.1) | sí |
| Grieta: vaivén del día | casi sin vaivén | 5.5 °C, contra 16.7 del aire | un tercio del aire |
| Grieta en mañanas nubladas, de 14 a 16 | a pocos grados del aire | −3.2 (−5.8 a 0.1) | sí |

"Enfriarse" lo medí así: desde el pico hasta que recorre el 90 % de la bajada hasta lo más frío de la madrugada siguiente. La nota no dice cómo se mide.

La piedra buena mira al estesureste (115°) y le tapan la tarde; le da más de frente a media mañana que a las 14, por eso su pico es más bajo y más temprano que el de la peor, que mira al oeste. La sombra le da sol de mañana (está abierta al este, como pide el lugar: "sombra en las horas de más calor") y llega a 10 °C sobre el aire a las 11.

### Notar y reaccionar

**La piedra buena en la mañana**, de la salida del sol a las 12, de 2026 a 2045:

| Mes | El chico la tuvo | No la tuvo | El chico la tiene y el grande se la quita | Solo el grande |
|---|---|---|---|---|
| abr | 599 de 600 | 1 | 593 | 0 |
| may | 620 de 620 | 0 | 620 | 0 |
| jun | 590 de 600 | 10 | 588 | 10 |
| jul | 591 de 620 | 29 | 591 | 28 |
| ago | 608 de 620 | 12 | 606 | 11 |
| sep | 590 de 600 | 10 | 588 | 9 |
| todo | 3598 de 3660 (98 %) | 62 | 3586 | 58 |

Pero **quien llega primero a la piedra es el chico, en el 91 % de las mañanas**. La toma libre, y el grande se la quita después. La nota dice lo contrario: el grande la toma, y el chico, que se calienta más rápido en otro sitio, se la pide antes de que el grande pueda contestar.

- **Por qué:** "sale cuando hay una piedra al sol que le sirva". Lo leí como "una cosa al sol más caliente que su cuerpo". El cuerpo del chico sigue más rápido a la grieta, que se enfría toda la noche, así que al amanecer está una o dos décimas más frío que el grande. Para él, la piedra "ya sirve" unos minutos antes, y sale primero.
- **Con la otra lectura** ("una cosa al sol", sin mirar su calor), lo corrí 8 temporadas. El grande llega primero el 100 % de las mañanas, y el chico se la toma **pidiéndosela** en el 97 %: es la mañana fresca de la nota, tal cual. El código quedó con mi lectura; el cambio es una línea.

**La mañana caliente casi no sale:** "solo el grande" en 58 de 3660 mañanas (1.6 %), casi todas en julio. Al amanecer de julio la grieta está a 31 °C o más en el 43 % de los días, así que el grande sí sale "en condición de pedir". Pero sobre la piedra se pasa de 40 en minutos y la deja por calor: el 88 % de las mañanas, unas 6 veces cada mañana. Al dejarla libre, la toma el chico. "Se queda con la piedra todo el rato" choca con que la piedra lo cocina.

**Mediodía:**

| Mes | Se va primero del sol por calor: el chico | el grande | Todos en la grieta a la vez, de 12 a 17 |
|---|---|---|---|
| abr | 553 | 39 | 545 de 600 |
| may | 476 | 143 | 552 de 620 |
| jun | 204 | 392 | 594 de 600 |
| jul | 98 | 518 | 610 de 620 |
| ago | 136 | 480 | 555 de 620 |
| sep | 180 | 417 | 445 de 600 |

- "El chico se va del sol primero" sale en abril y mayo. De junio a septiembre se va primero el grande: a esa hora el chico ya suele estar comiendo o en la grieta.
- "En los días más calientes los dos terminan en la grieta" sale siempre: en el cuarto de días más calientes (máxima de 38.8 °C o más), en el 100 %.

**Nunca pasa de su máximo, y de noche en la grieta:**

| Ente | No pasa nunca de | Lo más alto (paso por paso) | Minutos por encima | Días | De esos minutos, con la grieta ya por encima | De noche fuera de la grieta |
|---|---|---|---|---|---|---|
| chuckwalla | 42 °C | 40.28 °C | 0 | 0 | 0 | 0 |
| espinoso | 38 °C | 40.15 °C | 14 201 | 54 de 3660 | 14 036 (99 %) | 0 |

Lo más caliente que llegó la grieta: 40.15 °C. En una ola de calor (aire a 43-45 °C, con el arrastre de m-0016) la grieta sigue al aire con su ritmo de 12 horas y pasa de 38 a media tarde. Para el espinoso no queda ningún sitio más fresco. Los 38 son de Claude, sin verificar; los 42 del grande son medidos, y se cumplen.

**Otros conteos:**

- El chuckwalla cambia de sitio unas 59 veces al día; el espinoso, unas 32 (118 en abril).
- Alguien cede unas 4 veces al día (8 en abril y mayo, menos de 2 en agosto y septiembre).
- Mañanas nubladas: 14 en 20 temporadas. En 10 el grande salió igual antes de las 12, así que con tan pocas no se puede decir si "una mañana nublada el chuckwalla no sale".

### Las pruebas

`go vet ./... && go test ./...` pasa en el módulo del Demo 2, unos 40 s. Lo de "Lo que tiene que salir" se prueba sobre tres tramos (2026-27, 2150-51, 2400-01). Donde no se cumple la nota (la piedra buena bajo 20, el espinoso sobre 38 con la grieta caliente) la prueba vigila que no se mueva de lo de hoy, y lo dice. Las pruebas del Demo 1 pasan sin tocarlas.

## Lo que tienen que decidir Kendry y `master`

Lo que sigue es forma: dónde las reglas se podían leer de dos maneras o no decían algo, y cómo lo leí para seguir. Ninguna se resolvió por mi cuenta; cada una está en la configuración o en una línea del código.

1. **"Una piedra al sol que le sirva".** Leí "más caliente que su cuerpo" (sale primero el chico). La otra lectura, "cualquier cosa al sol", da la mañana fresca de la nota. **Recomiendo la segunda**: es la que da lo que la nota quiere que salga, y es más simple.
2. **La mañana caliente no sale** porque el grande se pasa de calor en la piedra y la suelta. ¿Se acepta así, se mira con los números (los 30 °C que suma el sol, o el cuerpo que tiende al calor de la piedra), o era una expectativa de más?
3. **El espinoso pasa de 38 cuando la grieta pasa de 38** (uno de cada cien días). Para Kendry: ¿la grieta debería quedar más fresca (lo que la nota deja fuera, "se entibia por la roca", podría ser al revés: la roca la amortigua más), se sube el máximo del espinoso (es de Claude), o se acepta?
4. **"Vuelve al sol cuando baja a 36".** En la lista, al bajar de 36 deja de mandar "no pasarse de calor" y manda "lo demás", que es quedarse donde está. Lo que lo devuelve al sol es "no andar frío", a 34. Por eso el grande va y viene unas 60 veces al día. ¿"Vuelve al sol" es un punto propio que lo manda al sol a 36?
5. **De noche y con lluvia, a la grieta:** no está entre los cuatro puntos. Lo puse primero en la lista, como un punto `resguardarse`. En `manda` se ve `no_andar_frio`, para quedarse en las palabras del contrato. ¿Va una quinta palabra en el contrato?
6. **Cómo se llevan la regla 3 y la 5** (ya estaba en "Lo que está flojo"). Lo construí como lo leyó Claude allí: la regla 5 decide quién pierde; el que pierde escoge con su lista entre los demás, y `manda` dice `ceder` durante un minuto, aunque su lista diga otra cosa.
7. **Quién es "el que cedió".** Leí que también lo es el que pide y pierde. Por eso tampoco vuelve a pedir ese sitio en 10 minutos; si no, desplegaría sin parar. Con el mismo tamaño y los dos en condición de pedir, se queda el que está.
8. **Cuánto dura desplegar:** la nota no lo dice. Un minuto (`pedir.dura_minutos`), para que la vista lo pueda ver; `ceder` también se ve un minuto.
9. **"Lo demás" cuando vuelve de comer:** va a la cosa cuyo calor está más cerca del medio de su "a gusto". Mientras no come, se queda donde está.
10. **Margen para cambiar de sitio:** la regla 6 solo da números para el calor. Para escoger sitio puse 0 (`margen_para_cambiar`).
11. **La lluvia en la grieta:** la nota da 15 minutos solo para la piedra. La grieta lleva su propio ritmo de 12 h con lluvia (la lluvia no la apura).
12. **"Dos tercios en tanto"** se tomó literal: queda un tercio del camino en ese tiempo.
13. **La temporada en el servidor:** `ir_a` fuera de abril a septiembre contesta 400; al pasar del 30 de septiembre salta al 1 de abril siguiente; a la hora real de diciembre arranca el 1 de abril de 2027.

**Puerto:** la simulación va en el **8127**. El 8124 es la simulación del Demo 1, el 8125 el lector del vault y el 8126 la vista de `visual`.

## Arreglos de la revisión (2026-12-09)

La revisión no encontró nada que bloquee. Se arreglaron cuatro cosas, con pruebas:

1. **Puerto 8127.**
2. **Lo que hace falta para el reinicio de las 3 se revisa al cargar**, y una configuración que no lo cumpla no arranca:
   - el punto `resguardarse` de noche va primero en la lista de cada ente, así ningún punto más arriba lo puede sacar de noche (es la forma barata de comprobarlo);
   - en cada resguardo caben todos los que pasan la noche ahí;
   - `reinicio_hora` cae de noche todos los días de la temporada, con el sol del lugar (un año normal y uno bisiesto).

   La prueba de que el reinicio no se nota corre ahora también con el mundo inventado, y lee el resguardo de cada ente en vez de suponerlo. Con el ente inventado más lento (cuerpo de 30 minutos, reinicio a las 2) el cuerpo salta una millonésima de grado, así que el margen de la prueba pasó a una cienmilésima. Alargar el repaso previo del cuerpo lo habría achicado, pero habría cambiado la huella de Tucson.
3. **El resguardo y el sitio de "sin sol" tienen que estar al alcance del ente**: se revisa al cargar.
4. **El calor de las cosas olvida lo repasado siempre igual**: el tramo más lejos del que se pide (si empatan, el más viejo). Antes, en un caso, dependía del orden del mapa. Solo cambiaba cuánto se calculaba, no los valores.

La huella de la temporada 2026 no cambió (`4df29685…bb94`).

Queda como está, porque solo es cosa de velocidad: notar y reaccionar guarda un solo estado de los entes. Pedir un momento de otro día rehace ese día desde su reinicio, así que alternar entre dos días lejanos (por ejemplo, dos vistas mirando fechas distintas) es lento, pero da lo mismo.

- 2026-12-09, merge `f763087` (a-0001): el Demo 2 ya no usa el `replace` al Demo 1; los sistemas viven en `motor/` (módulo `gwd/motor`) y el Demo 2 sirve también `/motor/vista/`.
- 2026-12-11, sobre `418f660` (v-0005, el rincón junto: la piedra buena mira a 150 en vez de 115): misma corrida de `cmd/medir` (2026 a 2035) antes y después. La piedra buena tiene el pico a las 14.7 en vez de las 14.2 (en el 97 % de los días despejados cae entre las 14 y las 16; antes, en el 73 %) y queda unos 0.8 °C más caliente sobre el aire; en abril, 20.4 en vez de 19.2. El chico se la quita al grande en el 95 % de las mañanas, antes el 98 %; la diferencia sale casi toda de abril (86 % en vez de 98 %). El grande la deja por calor antes de las 12 en 1480 mañanas de 1830, antes 1654, y el chico se la pide 4 veces por mañana en vez de 6. Las otras cosas casi no cambian. La simulación del 8127 se reinició con el archivo nuevo, y ya tiene m-0020.
- 2026-12-11, merge `dfaf4b9`: las pruebas del Demo 2 se pusieron al día con el lugar de v-0005. Se habían roto en `418f660` y nadie corrió las pruebas al cambiar el lugar.
  - **Huellas nuevas**, iguales en arm64 y amd64: semana del 2026-04-10, `01ac494d…cd51`; semana del 2026-08-10, `63d79ba9…a2cc`.
  - **Abril**: el chico tuvo la piedra buena 49, 42 y 57 de 60 mañanas en los tres tramos de años, así que la prueba ahora le exige el 65 % solo en abril. Los demás meses siguen en el 80 %; el más justo es julio de 2400-2401, con 51 de 62.
