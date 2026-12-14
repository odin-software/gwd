# La simulación del Demo 2

Los cuatro sistemas del Demo 2 corriendo como servidor en Go, según el encargo m-0017. Deja los datos del contrato, versión 3 (`vault/demos/demo-02-contrato.md`), y atiende las órdenes del taller.

- **Tiempo y clima:** el mismo código que usa el Demo 1, del motor, con la configuración de Tucson (D-0026), con el arrastre de la temperatura y `rayos` de m-0016.
- **El calor de las cosas** (`motor/calor/`): `vault/demos/demo-02-reglas-del-calor-de-las-cosas.md`.
- **Notar y reaccionar** (`motor/notar/`): `vault/demos/demo-02-reglas-de-notar-y-reaccionar.md`.
- **Mojarse** no entra: está apagado en este demo.

Desde a-0001 (A-0002, 2026-12-09) los sistemas viven en el motor (`motor/`, módulo `gwd/motor`; ver `motor/LEEME.md`). Aquí queda solo la composición del Demo 2: los números y qué sistemas lleva (`config/`, con `demo.json` y también el clima de Tucson; lo arma `motor/armar`, A-0012), los días en CSV, la medida, sus pruebas con Tucson y sus comandos. `go.mod` trae el motor con `replace gwd/motor => ../../../motor`; ya no importa el Demo 1.

Corre todo el año, con los entes igual que en verano (D-0034); el invierno se introduce después. Lo comprobado contra las notas es abril a septiembre (`medida.DesdeMes` a `HastaMes`). Qué salió contra lo que piden las notas, y lo que queda por decidir: `vault/construccion/demo-02-simulacion.md`.

## Levantarla

Ya no tiene servidor propio: la monta `gwd` en `/demos/demo-2/` (A-0008). Desde la raíz del repositorio, `go -C servidor run ./cmd/gwd -local` (ver `servidor/LEEME.md`). Las rutas de abajo van bajo ese prefijo. `gwd` pone la guardia de Host y Origin y sirve la vista y `lugar.json` (en `/demos/demo-2/lugar.json`).

## Cómo le pide los datos la vista

Las mismas rutas del Demo 1, con los datos de este contrato.

### `GET /estado` y `GET /flujo`

```sh
curl http://127.0.0.1:8120/demos/demo-2/estado
```

```json
{
  "datos": {
    "momento": "2026-06-15T09:05",
    "sol_altura": 45.41, "sol_rumbo": 88.34, "lluvia": 0, "nubes": 0.179, "temperatura": 28.11,
    "viento_fuerza": 8.36, "viento_rumbo": 190.5, "rayos": "no", "lluvia_cerca": [],
    "cosas": [
      { "nombre": "piedra-buena", "sol": 0.788, "calor": 35.83, "caben": 1, "entes": ["espinoso"] },
      { "nombre": "piedra-peor",  "sol": 0.446, "calor": 25.18, "caben": 1, "entes": [] },
      { "nombre": "grieta",       "sol": 0,     "calor": 26.51, "caben": 2, "entes": [] },
      { "nombre": "sombra",       "sol": 0.616, "calor": 31.81, "caben": 1, "entes": ["chuckwalla"] }
    ],
    "entes": [
      { "nombre": "chuckwalla", "donde": "sombra", "hace": "se_asolea", "ante": "", "calor": 30.73, "manda": "no_andar_frio" },
      { "nombre": "espinoso", "donde": "piedra-buena", "hace": "se_asolea", "ante": "", "calor": 35.47, "manda": "lo_demas" }
    ]
  },
  "reloj": { "pausado": false, "ritmo": 1, "momento_exacto": "2026-06-15T09:05:03.820", "instante_ms": 1781539503820 }
}
```

- Lo del cielo, con los nombres, unidades y redondeos del Demo 1, más `rayos` (`no`, `lejos` o `cerca`). No hay `mojado`.
- `cosas` va en el orden de `contrato/lugar.json`. `sol` a 0.001, `calor` a 0.01 °C. `entes` de cada cosa sale de dónde está cada ente.
- `entes` va en el orden de `config/entes.json`. `donde` es el nombre de una cosa o `fuera`; `ante` es el nombre del otro ente o vacío. Las palabras de `hace` y `manda` las trae cada ente en su configuración; la de `manda` es la de su punto (`nombre`, o si falta, su `tipo`). En Tucson son las cinco del contrato v3: de noche y con lluvia, `resguardarse` (m-0020).
- `/flujo` empuja lo mismo cada segundo (`?cada=200` para 200 ms) y enseguida después de cada orden.

### Un día entero en CSV

Desde a-0018, `gwd` ya no sirve estas rutas (su vista lee del flujo): el código que las escribe (`Series` en `dias/`) se queda para las herramientas. `paso` en minutos, de 1 a 60. Dan cualquier fecha, y las cuatro salen llenas todo el año.

| Serie | Columnas |
|---|---|
| `/dia?fecha=2026-06-15&paso=10` | `momento,sol_altura,sol_rumbo,lluvia,nubes,temperatura,viento_fuerza,viento_rumbo,rayos` |
| `/dia-cerca?fecha=…` | `momento,rumbo,distancia,fuerza` |
| `/dia-cosas?fecha=…` | `momento,nombre,sol,calor,caben,entes` (`entes` separados por `;`) |
| `/dia-entes?fecha=…` | `momento,nombre,donde,hace,ante,calor,manda` |

Un ente puede desplegar o ceder durante un minuto; con `paso` de más de 1 minuto puede no verse. Para mirarlo, `paso=1`.

## Cómo le manda órdenes

`POST /orden` con JSON, igual que el Demo 1 y solo con `gwd -local` (en público, 404): `pausar`, `seguir`, `ritmo` (`{"orden":"ritmo","valor":600}`) e `ir_a` (`{"orden":"ir_a","momento":"2026-08-15T15:40"}`, hora de Tucson), a cualquier fecha del año.

## Cómo está hecha

| Carpeta | Qué es |
|---|---|
| `pruebas/mundo/` | El mundo armado desde `config/demo.json` (y el inventado de `config/pruebas/`): saltar contra llegar, el reinicio, cuántos caben y las huellas de abril y agosto. |
| `dias/` | Los días enteros en CSV (`Series`), con los datos del contrato. Las rutas y los datos que `gwd` monta en `/demos/demo-2/` son del motor (`motor/servir`), con `contrato/datos.json` (A-0012, punto 3). |
| `medida/`, `cmd/medir` | Corre muchas temporadas (abril a septiembre, lo comprobado) y cuenta lo que piden las notas. |
| `pruebas/clima/` | Las pruebas del clima con los números de Tucson (la máxima con la de ayer y las tardes con rayos; el corte por hora), que antes estaban en el Demo 1. Solo pruebas. |
| `cmd/huella` | La huella de abril a septiembre, para comprobar que dos máquinas dan lo mismo. |
| `cmd/dia` | Un día como tabla, para mirarlo a ojo. |
| `config/` | Los números (D-0022), con el clima de Tucson (`tucson.json` y `armar_tucson.py`). |

Del motor (`motor/`): `calor` (el calor de las cosas; no sabe que hay entes), `notar` (notar y reaccionar; lee lo que deja el calor por su nombre en la pizarra, sin importar su código), `nombres` (los nombres de los datos de cada cosa y de cada ente en la pizarra), `tender` (acercarse a un valor a su ritmo, "dos tercios en tanto", con cuentas que dan lo mismo en cualquier procesador), `lugar` (lee `contrato/lugar.json`), y los que ya usaba el Demo 1: `comun` (la pizarra), `tiempo`, `clima`, `azar`, `cuentas`, `mundo` y `taller`.

**Ningún demo importa a otro.** Antes de a-0001 este `go.mod` traía el Demo 1 con un `replace`; ahora trae solo el motor, y lo que cambie en el clima llega a los dos demos al compilar. El HTTP de las rutas sigue siendo de cada demo, atado a su contrato; las guardias son una sola, en `motor/taller`.

**La pizarra solo guarda números**, como en el Demo 1. Lo de cada cosa va como `cosa:<nombre>:sol` y `cosa:<nombre>:calor`; lo de cada ente, como `ente:<nombre>:donde`, `…:hace`, `…:ante`, `…:calor` y `…:manda`, con las palabras convertidas en su número de orden. `notar` las vuelve a palabras para la vista.

**La configuración.** `config/demo.json` dice dónde está cada archivo (el clima es `config/tucson.json`, que sale de `config/armar_tucson.py` y de `motor/clima/corte_por_hora.py`; el lugar, `demos/demo-02/contrato/lugar.json`) y, para la medida, qué cosa es cuál. `config/calor.json` trae los números del calor de las cosas, con un material por cosa. `config/entes.json` trae a cada ente: su tamaño, su ritmo, su lista en orden con los números de cada punto y sus palabras. Cambiar un número es cambiar el JSON. El código no nombra ningún lugar ni ningún ente: `config/pruebas/` es otro lugar con tres entes inventados y otras palabras, y las pruebas lo corren sin tocar el código.

**Saltar da lo mismo que llegar (D-0020).**

- *Las cosas* tienen memoria, como lo mojado del Demo 1, y se resuelven igual: se repasan paso a paso, de minuto en minuto, desde un ancla que depende solo del instante (cada 72 horas, al menos 144 antes), empezando a la temperatura del aire. Con 144 horas, lo que se inventa al empezar queda en menos de una diezmilésima en la grieta, la más lenta.
- *Los entes* tienen dónde están, el calor del cuerpo, si están comiendo y a quién cedieron. Su día se repasa desde las 3 de la madrugada (`reinicio_hora`), cuando todos están en su resguardo porque de noche su lista lo manda. El cuerpo se pone al calor del resguardo, repasado tres horas antes para que lleve el mismo pequeño atraso de la noche verdadera. Desde ahí, cada 10 segundos (`paso_segundos`), cada ente nota y decide. Los sorteos salen de la semilla, el ente y el instante del paso. Una prueba comprueba, un día sí y otro no de tres años enteros y con los dos lugares, que justo antes del reinicio los entes ya están en el resguardo y que su cuerpo no salta más de una cienmilésima de grado (en Tucson, menos de una millonésima).
- *Lo que hace falta para que el reinicio valga* se revisa al cargar, y una configuración que no lo cumpla no arranca:
  - el primer punto de la lista de cada ente es `resguardarse` con una condición de noche en `cuando` (`{"dato": "sol_altura", "menos_de": 0}`), así ningún punto lo saca del resguardo de noche. Desde m-0034 (2026-12-13), `cuando` es una lista de condiciones sobre `sol_altura` o `lluvia`, con `menos_de` o `mas_de`, y basta una; los lagartos escriben así "de noche y con lluvia", y la huella no cambió;
  - en cada resguardo caben todos los entes que pasan la noche ahí;
  - el resguardo y el sitio de `sin_sol_se_queda_en` están en el `alcance` del ente;
  - `reinicio_hora` cae de noche (sol por debajo de la condición de noche de ese primer punto, en cada ente) todos los días del año, con el sol del lugar, en un año normal y en uno bisiesto.
- Hay un solo estado de los entes en todo el sistema. Pedir un momento de otro día rehace ese día desde su reinicio, así que alternar entre dos días lejanos es lento, pero da lo mismo.
- El paso de 10 segundos no es un número de los entes: es lo bastante corto para que el chico (que llega a dos tercios en 4 minutos) no se pase de calor entre un paso y otro.

**Las pruebas.**

```sh
go vet ./... && go test ./...   # unos 40 s
go run ./cmd/medir -desde 2026 -hasta 2045   # tablas contra lo que piden las notas (unos 25 s)
go run ./cmd/huella -anio 2026               # huella de abril a septiembre de 2026
go run ./cmd/dia -fecha 2026-06-15 -paso 10  # un día a ojo
```

`go test ./...` corre: las pruebas del clima de Tucson (`pruebas/clima/`); saltar contra llegar (con el lugar del contrato y con el inventado, cruzando el reinicio); volver atrás; que el reinicio no se note; que en ninguna cosa haya más entes de los que caben; que una hora de reinicio de día no se acepte; las comprobaciones de la configuración de los entes; que lo repasado de las cosas se olvide siempre igual; las palabras del mundo inventado; las huellas de una semana de abril y una de agosto de 2026; lo que tiene que salir, sobre tres tramos de años (2026-27, 2150-51, 2400-01); la regla 1 y las reglas 2 a 4 con un mundo de mentira; que no andar frío va a una cosa al sol sin comparar su calor con el del cuerpo y que de noche `manda` dice `resguardarse` (`motor/notar`, m-0020); que el grande llega primero a la piedra buena y el chico se la toma pidiéndosela; y los datos del contrato y los CSV (en `dias/`; las órdenes y el flujo, en `motor/servir`; Host y Origin, en `servidor/` de la raíz).

Desde m-0029 (2026-12-12, la luna en el sistema de tiempo) la huella de `cmd/huella` es `27dde19956aea5ef12e886c4132bb707774101d1b494e00323cc1e8db743207c` (redondeada `0a30d471d1e711157a843fab4ab55e36fd6fe71af33355e129a13b0f0db2d28a` desde a-0020, 2026-12-14: todo rumbo va de 0 a menos de 360, y en 2026 una sola muestra de las 52 560, `sol_rumbo` del 17 de julio a las 00:30, pasa de 360 a 0; de m-0029, `bc3d36ba…2245`): la exacta cambia solo porque entran las claves `luna_*`. La de abajo es la de antes.

**Huella de abril a septiembre de 2026**, cada 10 minutos, igual en darwin/arm64 y darwin/amd64 (Rosetta), Go 1.24.2. Medida el 2026-12-11 en a-0011: quitar la temporada no la cambió (la simulación nunca la miraba; solo el servidor). Desde m-0021 (el año entero de Tucson):

```
huella exacta:     115e64d5fec462cd9f8d54caead752ee1985a6de27ff1ff7f3547237bb525171
huella redondeada: 324fe23d2954a42e1d9a9239368ef5215e2d8d576face9b62b9d3576648105c8
```

Entre m-0020 y m-0021: exacta `f8e6c39c…cb54`, redondeada `399a5a8e…73f2`. Antes de m-0020 (m-0019 y a-0001, el mismo día): exacta `46dfe2d0…7239`, redondeada `2999cbf9…0a59`. Que `manda` diga `resguardarse` no cambia la huella: la pizarra guarda el número del punto, no su palabra.

**Si se escriben cuentas nuevas:** igual que en el Demo 1, cada producto que se suma va dentro de `float64(...)`, y los ángulos salen de `motor/cuentas`. Las potencias y exponenciales, de `motor/tender` (`tender.Exp`), no de `math.Exp` ni `math.Pow`.
