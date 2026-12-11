# La simulación del Demo 1

Los tres sistemas del Demo 1 (tiempo, clima y mojarse) corriendo como servidor en Go, según el encargo m-0005. Deja los datos del contrato, versión 3 (`vault/demos/demo-01-contrato.md`), y atiende las órdenes del taller.

Desde a-0001 (A-0002, 2026-12-09) los sistemas viven en el motor (`motor/`, módulo `gwd/motor`; ver `motor/LEEME.md`). Aquí queda solo la composición del Demo 1: qué sistemas lleva (`armar/`), los números de su mundo (`config/`), su servidor con las rutas de su contrato, sus pruebas con Santo Domingo y sus comandos. `go.mod` trae el motor con `replace gwd/motor => ../../../motor`; no importa ningún otro demo.

## Levantarla

```sh
./servir.sh                         # arranca a la hora real de Santo Domingo, ritmo 1
./servir.sh -ir-a 2026-08-15T14:00  # arranca en ese momento
PUERTO=8125 ./servir.sh             # otro puerto (por defecto 8124)
```

Escucha en `127.0.0.1` y en la dirección de Tailscale de la máquina, nunca en `0.0.0.0` (D-0018): `-escuchar` solo acepta IPs escritas como número que sean de la máquina o de Tailscale (100.64.0.0/10), y escribe las direcciones completas al arrancar. Esa regla, la guardia de Host y Origin, el reloj y servir los archivos de la vista son de `motor/taller`, iguales para los dos demos. Además de los datos, sirve la vista (`/vista/`) y el contrato (`/contrato/`) desde la carpeta del demo, así que la vista se puede abrir en el mismo servidor.

También sirve `/motor/vista/` (el cielo, las nubes, las cortinas y los rumbos que la vista importa, encargo v-0004) desde la carpeta que diga `-motor-vista`: por defecto `../../../motor/vista`, la del repositorio vista desde `sim/`; vacía, no se sirve. Es lo único que sale de fuera de la carpeta del demo: nunca la raíz del repositorio ni el vault. Toda ruta con un tramo `..` (también escrito `%2e%2e` o `..%2f`) da 404, en cualquier ruta, sin redirigir.

## Cómo le pide los datos la vista

Todo es JSON o CSV por HTTP. La simulación decide su paso: la vista no debe suponer uno. Cada respuesta trae el momento exacto.

### `GET /estado`

Los datos de este momento y cómo está el reloj del taller.

```sh
curl http://127.0.0.1:8124/estado
```

```json
{
  "datos": {
    "momento": "2026-09-07T15:00",
    "sol_altura": 53.04, "sol_rumbo": 254.61,
    "lluvia": 0, "nubes": 0.43, "temperatura": 32.51,
    "viento_fuerza": 7.07, "viento_rumbo": 135.9,
    "mojado": 0,
    "lluvia_cerca": [ { "rumbo": 148, "distancia": 13.87, "fuerza": 1.84 } ]
  },
  "reloj": { "pausado": true, "ritmo": 1, "momento_exacto": "2026-09-07T15:00:00.000", "instante_ms": 1788807600000 }
}
```

- `datos` son los nueve valores del contrato con sus nombres, unidades y rangos, más la lista `lluvia_cerca` (vacía casi siempre, nunca ausente), ordenada de la más cerca a la más lejos.
- `rayos` (`no`, `lejos` o `cerca`) es del contrato del Demo 2 y solo va si la configuración del mundo trae rayos (Tucson sí, Santo Domingo no). Sin él, el JSON es el del Demo 1.
- `momento` va al minuto, como en el contrato. `reloj.momento_exacto` lleva segundos y milésimas, para quien quiera mover cosas entre minuto y minuto.
- Los valores van redondeados: sol a 0.01°, lluvia a 0.01 mm/h, nubes a 0.001, temperatura a 0.01 °C, viento a 0.01 km/h y 0.1°, mojado a 0.001.

### `GET /flujo` (Server-Sent Events)

Empuja el mismo JSON de `/estado` cada segundo, y enseguida después de cada orden. Con `?cada=200` empuja cada 200 ms (de 100 a 60 000).

```js
const flujo = new EventSource('http://127.0.0.1:8124/flujo?cada=500');
flujo.onmessage = (e) => { const { datos, reloj } = JSON.parse(e.data); /* pintar */ };
```

```sh
curl -N http://127.0.0.1:8124/flujo
```

### `GET /dia?fecha=AAAA-MM-DD&paso=10` y `GET /dia-cerca?fecha=…&paso=10`

Un día entero, en CSV, con las mismas columnas que los días de ejemplo del contrato (`dia-de-ejemplo.csv` y `dia-de-ejemplo-lluvia-cerca.csv`). `paso` va en minutos, de 1 a 60. Como una fecha da siempre el mismo día, se puede pedir antes de llegar a ella. Si el mundo trae rayos, `/dia` agrega al final la columna `rayos`.

**Cambiar `datos.js` de la vista es cambiar una URL:** `cargarDiaDeEjemplo('/dia?fecha=2026-09-07')` lee este CSV igual que lee el del contrato. Para seguir el tiempo en vivo, la forma natural es `/flujo`.

## Cómo le manda órdenes

`POST /orden` con un JSON. Contesta con el mismo JSON de `/estado`, ya con la orden cumplida; si no la entiende, contesta 400 con `{"error": "..."}`.

| Orden | JSON |
|---|---|
| `pausar` | `{"orden": "pausar"}` |
| `seguir` | `{"orden": "seguir"}` |
| `ritmo` | `{"orden": "ritmo", "valor": 600}` (veces más rápido que el tiempo real; 1 es la hora real) |
| `ir_a` | `{"orden": "ir_a", "momento": "2026-08-15T15:40"}` (hora de Santo Domingo; también vale con segundos o solo la fecha) |

```sh
curl -X POST -H 'Content-Type: application/json' -d '{"orden":"ir_a","momento":"2026-08-15T15:40"}' http://127.0.0.1:8124/orden
curl -X POST -H 'Content-Type: application/json' -d '{"orden":"ritmo","valor":600}' http://127.0.0.1:8124/orden
```

Saltar con `ir_a` da exactamente lo mismo que llegar dejando correr el tiempo, también para `mojado` (D-0020).

La orden tiene que ir con `Content-Type: application/json` (si no, 415) y sin nada después del JSON (si no, 400).

**Desde otra página.** El servidor solo atiende peticiones dirigidas a `127.0.0.1`, `localhost`, `[::1]`, su IP de Tailscale o su nombre de MagicDNS (que `servir.sh` le pasa con `-nombre`); con otro `Host` contesta 403. Una página servida desde cualquiera de esos nombres, en cualquier puerto (por ejemplo la vista con su `servir.sh`, en 8123), puede leer y mandar órdenes: vale `http://localhost:8123` hablándole a `http://127.0.0.1:8124` y al revés. Páginas de otros sitios reciben 403.

## Cómo está hecha

| Carpeta | Qué es |
|---|---|
| `armar/` | Junta los sistemas del Demo 1 en orden (tiempo, clima y mojarse para cada cosa) y lee la configuración (`armar.Cargar`). Sus pruebas: saltar contra llegar, el mundo inventado, errores de configuración y las huellas de enero y agosto. |
| `servidor/` | HTTP con las rutas y los datos del contrato del Demo 1. El reloj, las guardias y los archivos de la vista vienen de `motor/taller`. |
| `pruebas/clima/`, `pruebas/mojarse/` | Las comprobaciones de las notas de reglas con los números de Santo Domingo y el lugar que se moja. Solo pruebas: el código del clima y de mojarse está en el motor. |
| `cmd/medir` | Corre muchos años y pone lo simulado al lado de lo medido en Santo Domingo. Cuenta con `motor/clima/medida`. |
| `cmd/huella` | La huella de un año, para comprobar que dos máquinas dan lo mismo. |
| `cmd/dias` | Los días de `/dia` y `/dia-cerca` en archivos, `<salida>/<serie>/AAAA-MM-DD.csv`, byte por byte iguales, para gwd.systems (A-0005, A-0007). |
| `cmd/sim` | El servidor. |
| `config/` | Los números de Santo Domingo y del lugar que se moja (D-0022). |

Del motor: la pizarra (`comun`), `tiempo`, `clima`, `mojarse`, `mundo` (corre los sistemas y lee JSON), `azar`, `cuentas` y `taller`.

**La configuración.** `config/santo-domingo.json` es el mundo: dónde está (para el sol) y todos los números del clima. `lluvia.agua_por_mes` (doce números, opcional) multiplica el agua de cada aguacero según el mes; si falta, vale 1. `temperatura.arrastre_del_dia` (opcional, de 0 a menos de 1) es cuánto de lo que se corrió la temperatura ayer arrastra hoy; si falta, o con 0, cada día sale por su cuenta, bit por bit como antes. `temperatura.aguacero_por_hora` (opcional, 24 números por época) dice qué parte del corte del aguacero (`temperatura.aguacero`) le toca a uno que empieza a cada hora del día, de 0:00 a 23:00, en línea recta entre dos horas (regla 4, punto 5; D-0030); si falta, vale 1 a toda hora, bit por bit como antes. `lluvia.rayos` (opcional) dice qué parte de los aguaceros trae rayos, por ánimo y época, y hasta cuántos km están `cerca`; si falta, el mundo no deja `rayos`. La mínima y la máxima de cada mes son las de un día seco (D-0028), a mitad de mes. El clima de Tucson (m-0014, m-0016) vive desde a-0001 en el Demo 2 (`demos/demo-02/sim/config/tucson.json`, con su `armar_tucson.py`). Los dos guiones sacan la curva del corte por hora con `motor/clima/corte_por_hora.py` (m-0019), que es del clima y no de un lugar; los JSON salen siempre de los guiones, no se editan a mano. `config/lugar.json` son los ritmos del lugar que se moja. Cambiar un número es cambiar el JSON; el código no nombra ningún lugar. `config/armar_santo_domingo.py` deja escrito de dónde salió cada número (desde los CSV del vault). En `motor/config/pruebas/` hay un mundo inventado (dos ánimos, tres épocas, otro lugar) y un charco, los mundos de prueba del motor; las pruebas de `armar/` y `servidor/` también los cargan, sin tocar el código.

```sh
go run ./cmd/sim -mundo ../../../motor/config/pruebas/inventado.json -cosa ../../../motor/config/pruebas/charco.json
```

**Las pruebas.** Desde a-0001, las que miden Santo Domingo están aquí; las de forma con el mundo inventado y el charco (el agua del mes, arrastre 0, el corte parejo, el charco), en `motor/`; y las de Tucson (la máxima con la de ayer y las tardes con rayos, el corte por hora con saltar es llegar), en el Demo 2. La prueba de `/dia` con rayos usa Santo Domingo con rayos armado en la prueba, porque Tucson ya no está aquí. Lo que se comprueba, encargo por encargo: las comprobaciones de las dos notas de reglas (150 años sorteados; desde m-0009, también la duración de los aguaceros y la lluvia de cada mes; desde m-0011, el agua de cada aguacero por mes, también con el mundo inventado), el salto contra la llegada (valores, `lluvia_cerca` y momento), la configuración inventada, las huellas de enero y de agosto de 2026, que tienen que dar igual en cualquier máquina, y el servidor (órdenes, Host, Origin, parámetros y CSV). Desde m-0016, también el arrastre (con 0 da lo mismo que sin él; saltar es llegar; la correlación con ayer y la dispersión, en tres tramos), los rayos (sin rayos no hay dato; no cambian nada más; cerca y lejos según la distancia) y Tucson (la máxima con la de ayer y las tardes con rayos, en tres tramos). Desde m-0019, el corte por hora (en 1 a toda hora da lo mismo que sin la curva, en los tres mundos; sale de la hora en que empieza el aguacero; saltar es llegar). Todas siguen, repartidas como se dice al principio. Desde a-0001, también el motor tiene las suyas del taller (dónde se escucha, Host y Origin, no subir de carpeta).

**Cómo se sigue la memoria sin romper el salto.** Lo que se corre la temperatura de un día no se guarda: se vuelve a sacar desde los sorteos de los días anteriores, que dependen solo de su fecha, mirando hacia atrás hasta que un día pesa menos de una milésima (con 0.7, 20 días). Así una fecha da lo mismo se llegue como se llegue (D-0020). La suma se escala para que un día se aparte de su mes lo mismo que sin arrastre.

```sh
go vet ./... && go test ./...
go run ./cmd/medir -desde 2000 -hasta 2199     # tablas de lo simulado contra lo medido
go run ./cmd/huella                            # huella de 2026
go run ./cmd/huella -mundo ../../demo-02/sim/config/tucson.json   # la huella de Tucson de abajo (el archivo es del Demo 2)
```

Huellas exactas de 2026, cada 10 minutos, desde m-0019 (2026-12-09; iguales en darwin/arm64 y darwin/amd64): Santo Domingo `61a2176d61abf3f546a65a957128b327ef5c3f01e83ba8eec910c13839c8643a`, Tucson `738acc5bd95428a902d301d8840bbfb1a48f355c4f6a28e34010017c6b9091b8` (desde m-0023, 2026-12-11: el desvío del día por época; antes `fe1228b0…475e` de m-0019 y `c081b645…83f7` de m-0021), el mundo inventado `735480056e82a4c927af1dd19385de6298164ed5572ba1c8d9c7ddd7214d717d` (no cambió: no trae la curva). Antes de m-0019 (m-0016): Santo Domingo `8fc93869…ce997`, Tucson `9a72caa8…2f59f0`. Después de sacar el motor a su carpeta (a-0001, 2026-12-09) las tres salen iguales bit por bit, en las dos máquinas. La de Tucson lleva lo mojado del lugar del Demo 1 (`-cosa` por defecto): se saca con el comando de arriba. El mundo inventado: `go run ./cmd/huella -mundo ../../../motor/config/pruebas/inventado.json -cosa ../../../motor/config/pruebas/charco.json`.

**Si se escriben cuentas nuevas:** cada producto que se suma va dentro de `float64(...)` (por ejemplo `a + float64(b*c)`), y los ángulos se sacan con `cuentas.Sen`, `cuentas.Cos`, etc., no con `math.Sin`. Si no, arm64 y amd64 dan días distintos en el último decimal. Está explicado en `motor/cuentas/cuentas.go` y `motor/cuentas/trig.go`, y la prueba de la huella lo vigila.
