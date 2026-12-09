# La simulación del Demo 2

Los cuatro sistemas del Demo 2 corriendo como servidor en Go, según el encargo m-0017. Deja los datos del contrato, versión 2 (`vault/demos/demo-02-contrato.md`), y atiende las órdenes del taller.

- **Tiempo y clima:** el mismo código del Demo 1 con la configuración de Tucson (D-0026), con el arrastre de la temperatura y `rayos` de m-0016.
- **El calor de las cosas** (`calor/`): `vault/demos/demo-02-reglas-del-calor-de-las-cosas.md`.
- **Notar y reaccionar** (`notar/`): `vault/demos/demo-02-reglas-de-notar-y-reaccionar.md`.
- **Mojarse** no entra: está apagado en este demo.

Corre de abril a septiembre. Qué salió contra lo que piden las notas, y lo que queda por decidir: `vault/construccion/demo-02-simulacion.md`.

## Levantarla

```sh
./servir.sh                         # arranca a la hora real de Tucson; fuera de abril a septiembre, el 1 de abril siguiente
./servir.sh -ir-a 2026-06-15T06:00  # arranca en ese momento
PUERTO=8137 ./servir.sh             # otro puerto (por defecto 8127)
```

Escucha en `127.0.0.1` y en la dirección de Tailscale de la máquina, nunca en `0.0.0.0` (D-0018), igual que el Demo 1, y escribe las direcciones completas al arrancar. Sirve también la vista (`/vista/`) y el contrato (`/contrato/`) desde `demos/demo-02`.

## Cómo le pide los datos la vista

Las mismas rutas del Demo 1, con los datos de este contrato.

### `GET /estado` y `GET /flujo`

```sh
curl http://127.0.0.1:8127/estado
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
- `entes` va en el orden de `config/entes.json`. `donde` es el nombre de una cosa o `fuera`; `ante` es el nombre del otro ente o vacío. Las palabras de `hace` y `manda` las trae cada ente en su configuración.
- `/flujo` empuja lo mismo cada segundo (`?cada=200` para 200 ms) y enseguida después de cada orden.

### Un día entero en CSV

`paso` en minutos, de 1 a 60; la fecha tiene que caer de abril a septiembre.

| Ruta | Columnas |
|---|---|
| `/dia?fecha=2026-06-15&paso=10` | `momento,sol_altura,sol_rumbo,lluvia,nubes,temperatura,viento_fuerza,viento_rumbo,rayos` |
| `/dia-cerca?fecha=…` | `momento,rumbo,distancia,fuerza` |
| `/dia-cosas?fecha=…` | `momento,nombre,sol,calor,caben,entes` (`entes` separados por `;`) |
| `/dia-entes?fecha=…` | `momento,nombre,donde,hace,ante,calor,manda` |

Un ente puede desplegar o ceder durante un minuto; con `paso` de más de 1 minuto puede no verse. Para mirarlo, `paso=1`.

## Cómo le manda órdenes

`POST /orden` con JSON, igual que el Demo 1: `pausar`, `seguir`, `ritmo` (`{"orden":"ritmo","valor":600}`) e `ir_a` (`{"orden":"ir_a","momento":"2026-08-15T15:40"}`, hora de Tucson). `ir_a` fuera de abril a septiembre contesta 400. Cuando el reloj pasa del 30 de septiembre, salta al 1 de abril del año siguiente.

Las mismas guardias de Host y Origin del Demo 1: una página servida desde `127.0.0.1`, `localhost`, la IP de Tailscale o su nombre de MagicDNS, en cualquier puerto, puede leer y mandar órdenes; las demás reciben 403.

## Cómo está hecha

| Carpeta | Qué es |
|---|---|
| `calor/` | El calor de las cosas. No sabe que hay entes. |
| `notar/` | Notar y reaccionar. Lee lo que deja el calor de las cosas por su nombre en la pizarra, sin importar su código. |
| `nombres/` | Los nombres de los datos de cada cosa y de cada ente en la pizarra: lo único que comparten los dos sistemas nuevos. |
| `tender/` | El mecanismo que comparten la piedra y el cuerpo: acercarse a un valor a su ritmo ("dos tercios en tanto"), con cuentas que dan lo mismo en cualquier procesador. |
| `lugar/` | Lee `contrato/lugar.json`. |
| `armar/` | Junta los cuatro sistemas en orden y lee la configuración. |
| `servidor/` | HTTP. El reloj del taller es el del Demo 1. |
| `medida/`, `cmd/medir` | Corre muchas temporadas y cuenta lo que piden las notas. |
| `cmd/huella` | La huella de una temporada, para comprobar que dos máquinas dan lo mismo. |
| `cmd/dia` | Un día como tabla, para mirarlo a ojo. |
| `config/` | Los números (D-0022). |

**El código del Demo 1 se usa, no se copia.** `go.mod` dice `replace gwd/demo-01/sim => ../../demo-01/sim`: los paquetes `comun` (la pizarra), `tiempo`, `clima`, `azar`, `cuentas`, `mundo` y el reloj de `servidor` vienen de su carpeta, y lo que cambie allá llega aquí al compilar. No hace falta `go.work`. Lo que no se pudo usar tal cual es el HTTP del Demo 1, atado a su contrato: el de aquí repite sus guardias. Si un tercer demo vuelve a necesitarlas, conviene sacarlas a un paquete común (eso sería tocar el Demo 1).

**La pizarra solo guarda números**, como en el Demo 1. Lo de cada cosa va como `cosa:<nombre>:sol` y `cosa:<nombre>:calor`; lo de cada ente, como `ente:<nombre>:donde`, `…:hace`, `…:ante`, `…:calor` y `…:manda`, con las palabras convertidas en su número de orden. `notar` las vuelve a palabras para la vista.

**La configuración.** `config/demo.json` dice dónde está cada archivo (el clima es `demos/demo-01/sim/config/tucson.json`; el lugar, `demos/demo-02/contrato/lugar.json`), los meses que corre y, para la medida, qué cosa es cuál. `config/calor.json` trae los números del calor de las cosas, con un material por cosa. `config/entes.json` trae a cada ente: su tamaño, su ritmo, su lista en orden con los números de cada punto y sus palabras. Cambiar un número es cambiar el JSON. El código no nombra ningún lugar ni ningún ente: `config/pruebas/` es otro lugar con tres entes inventados y otras palabras, y las pruebas lo corren sin tocar el código.

**Saltar da lo mismo que llegar (D-0020).**

- *Las cosas* tienen memoria, como lo mojado del Demo 1, y se resuelven igual: se repasan paso a paso, de minuto en minuto, desde un ancla que depende solo del instante (cada 72 horas, al menos 144 antes), empezando a la temperatura del aire. Con 144 horas, lo que se inventa al empezar queda en menos de una diezmilésima en la grieta, la más lenta.
- *Los entes* tienen dónde están, el calor del cuerpo, si están comiendo y a quién cedieron. Su día se repasa desde las 3 de la madrugada (`reinicio_hora`), cuando todos están en su resguardo porque de noche su lista lo manda. El cuerpo se pone al calor del resguardo, repasado tres horas antes para que lleve el mismo pequeño atraso de la noche verdadera. Desde ahí, cada 10 segundos (`paso_segundos`), cada ente nota y decide. Los sorteos salen de la semilla, el ente y el instante del paso. Una prueba comprueba, día por día en tres temporadas y con los dos lugares, que justo antes del reinicio los entes ya están en el resguardo y que su cuerpo no salta más de una cienmilésima de grado (en Tucson, menos de una millonésima).
- *Lo que hace falta para que el reinicio valga* se revisa al cargar, y una configuración que no lo cumpla no arranca:
  - el primer punto de la lista de cada ente es `resguardarse` con `de_noche`, así ningún punto lo saca del resguardo de noche;
  - en cada resguardo caben todos los entes que pasan la noche ahí;
  - el resguardo y el sitio de `sin_sol_se_queda_en` están en el `alcance` del ente;
  - `reinicio_hora` cae de noche (sol por debajo de `noche_si_sol_bajo_de`) todos los días de la temporada, con el sol del lugar, en un año normal y en uno bisiesto.
- Hay un solo estado de los entes en todo el sistema. Pedir un momento de otro día rehace ese día desde su reinicio, así que alternar entre dos días lejanos es lento, pero da lo mismo.
- El paso de 10 segundos no es un número de los entes: es lo bastante corto para que el chico (que llega a dos tercios en 4 minutos) no se pase de calor entre un paso y otro.

**Las pruebas.**

```sh
go vet ./... && go test ./...   # unos 40 s
go run ./cmd/medir -desde 2026 -hasta 2045   # tablas contra lo que piden las notas (unos 25 s)
go run ./cmd/huella -anio 2026               # huella de la temporada 2026
go run ./cmd/dia -fecha 2026-06-15 -paso 10  # un día a ojo
```

`go test ./...` corre: saltar contra llegar (con el lugar del contrato y con el inventado, cruzando el reinicio); volver atrás; que el reinicio no se note; que en ninguna cosa haya más entes de los que caben; que una hora de reinicio de día no se acepte; las comprobaciones de la configuración de los entes; que lo repasado de las cosas se olvide siempre igual; las palabras del mundo inventado; las huellas de una semana de abril y una de agosto de 2026; lo que tiene que salir, sobre tres tramos de años (2026-27, 2150-51, 2400-01); la regla 1 y las reglas 2 a 4 con un mundo de mentira; y el servidor (contrato, órdenes, temporada, Host, Origin y CSV).

**Huella de la temporada 2026**, cada 10 minutos, igual en darwin/arm64 y darwin/amd64 (Rosetta), Go 1.24.2, el 2026-12-09 (otra vez el mismo día con m-0019, el corte del aguacero por hora del clima del Demo 1):

```
huella exacta:     46dfe2d092416d699b7c1ef49c6ffb6e87d56079f503b6f536e0ccfbb92e7239
huella redondeada: 2999cbf98520e6347589beae3a750d811231389c917d0a3ffd6df5721f470a59
```

**Si se escriben cuentas nuevas:** igual que en el Demo 1, cada producto que se suma va dentro de `float64(...)`, y los ángulos salen de `cuentas` del Demo 1. Las potencias y exponenciales, de `tender.Exp`, no de `math.Exp` ni `math.Pow`.
