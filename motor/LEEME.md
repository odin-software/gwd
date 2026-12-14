# El motor

Los sistemas de GWD y lo que comparten, aparte de los demos (A-0002, encargo a-0001, 2026-12-09). Un sistema vive aquí desde que nace, aunque solo lo use un demo: vivir aquí no lo declara general, dice que no es de ningún lugar. Los números de cada mundo están en el demo que lo usa (`demos/<demo>/sim/config/`).

Dos partes en la misma carpeta:

- **La simulación:** el módulo Go `gwd/motor` (`go.mod` aquí). Cada demo lo trae con `replace gwd/motor => ../../../motor`.
- **La vista:** `vista/` (de `visual`): `cielo.js`, `nubes.js`, `cortina.js`, `rumbos.js`. Go no la mira; la sirve `gwd`. Las vistas de los demos la importan como `/motor/vista/...`.
- **three.js:** `vista/three/` es una copia sin modificar de los archivos de three 0.187.0 que usan las vistas, tomados de `landing/node_modules/three` (`build/` y `examples/jsm/`), con su `LICENSE` (A-0011 punto 3, v-0010). La misma versión exacta que la landing: si una sube, suben las dos. `gwd` y `juntar.sh` dejan salir solo esos archivos.

## Qué hay

| Paquete | Qué es |
|---|---|
| `comun` | La pizarra: cada sistema deja y lee datos por nombre; ningún sistema importa a otro. |
| `tiempo` | El momento, el sol (fórmulas de NOAA) y la luna (Meeus, comprobada contra JPL Horizons en `luna_test.go`). |
| `clima` | Las reglas del clima. `clima/medida` lo corre muchos años y cuenta lo que contaron los informes; `clima/corte_por_hora.py` saca la curva del corte del aguacero por hora para los guiones que arman la configuración de cada lugar. |
| `mojarse` | Mojarse, para una cosa. Dos maneras (`"manera"`): `repaso` (la de siempre, que recalcula desde el ancla) y `seguir` (con memoria: sigue desde el valor del paso anterior; la usa el Demo 3, una por mata). `no_baja_de` y `al_nacer`. |
| `crecer` | Lo verde y lo seco de cada mata (Demo 3): crece hacia su tope con el suelo mojado, se seca sin agua, lo seco se gasta. El tope es el área de la mata, que trae el lugar, por los kilos por metro de su planta (m-0033). Tiene memoria. |
| `energia` | La energía de los entes que la tienen (Demo 3): gastan por vivir, caminar y pedir; comen de las reservas de la mata en que están. Un mundo sin este sistema corre igual que antes. |
| `calor` | El calor de las cosas. |
| `notar` | Notar y reaccionar. Los tipos de punto de la lista son la forma; la palabra que se ve en `manda` es la del punto en la configuración (`nombre`, o su `tipo` si falta). Dos maneras (`"manera"`): `repaso` (Demo 2, recalcula desde el ancla) y `seguir` (Demo 3, con memoria). Con `seguir` hay además `comer` (renglones repetidos, `energia_bajo_de`/`hasta`) e `irse`. Cuándo vale `resguardarse` lo dice `cuando`: una lista de condiciones sobre `sol_altura` o `lluvia`, con `menos_de` o `mas_de`; basta una (m-0034). |
| `nombres` | Cómo se llaman en la pizarra los datos de cada cosa y de cada ente (`cosa:<id>:<dato>`, `ente:<id>:<dato>`). |
| `tender` | Acercarse a un valor a su ritmo, con cuentas que dan lo mismo en cualquier procesador. |
| `lugar` | Lee el archivo del lugar (cosas, dónde están, qué les tapa el sol, cuántos caben; si las trae, la clase de cada cosa y el área de cada mata). |
| `azar`, `cuentas` | Sorteos que dependen solo de una llave, y cuentas que dan lo mismo en arm64 y amd64. |
| `mundo` | `Mundo` corre los sistemas en orden; `Vivo` (memoria.go) es un mundo con memoria (A-0009): nace, da pasos, da su `Memoria` y la `Recuerda` por nombre; `Config` es el archivo de un mundo; `LeerJSON` (y `LeerJSONDe`, desde un `fs.FS`) lee sin aceptar nombres desconocidos. Qué sistemas lleva cada mundo lo dice su archivo y lo arma `armar`. |
| `armar` | Arma un mundo desde su archivo (`demo.json`, A-0012): la lista `sistemas` dice qué sistemas lleva, en qué orden (el de la lista) y con qué archivo cada uno (`config`), su `manera` si la pide y `por_cada` (una clase de cosa del lugar) si va uno por cada cosa. El catálogo (`catalogo.go`) dice cómo se construye cada sistema con su archivo, el mundo (tiempo, clima, semilla), el lugar y el paso del mundo vivo. Lo que cruza sistemas lo revisa cada sistema al construirse: mojarse por cosa no baja de 1 junto al agua, notar y energía leen cada uno su parte del archivo de entes por clases, notar revisa el reinicio de noche y crecer que sus matas sean las del lugar. Sus pruebas arman un mundo vivo inventado solo con archivos (`config/pruebas/vivo/`). |
| `servir` | El servidor de demo (a-0018): `estado`, `flujo`, `orden` (solo en local), el reloj y el dueño que avanza un mundo con memoria. No conoce a ningún demo: arma los datos de cada uno con el archivo de su contrato (`contrato.go`, A-0012 punto 3: `demos/<demo>/contrato/datos.json`, que nombra su `demo.json`), preguntando a los sistemas lo que la pizarra no dice tal cual (`comun.Palabras`, `comun.Fijos`, `comun.ConEntes`); a un demo le pone sus rutas propias. La memoria sale y entra en bytes; el archivo es de `gwd`. |
| `taller` | Lo que comparten los demos y `gwd` y no es de ningún contrato: el reloj del taller, dónde se escucha (solo 127.0.0.1 o Tailscale, D-0018), la guardia de Host y Origin, y no dejar subir de carpeta (v-0004). |

## Las reglas

- El motor no lee archivos de ningún demo, y no importa ningún paquete de un demo: buscar `gwd/demo-` dentro de `motor/` no da nada en el código.
- Sus pruebas usan mundos de prueba propios: `config/pruebas/inventado.json` (dos ánimos, tres épocas, otro lugar), `config/pruebas/losa.json` y `config/pruebas/charco.json` (dos cosas que se mojan) y `config/pruebas/vivo/` (un mundo vivo entero, para `armar`). Las pruebas de forma de un sistema (arrastre, rayos, mojarse) viven aquí con esos mundos; las que comparan con un lugar de verdad (Santo Domingo, Tucson) o revisan los números de un demo están en su demo (A-0003).
- **Si se escriben cuentas nuevas:** cada producto que se suma va dentro de `float64(...)`, los ángulos salen de `cuentas` (no de `math.Sin`), y las potencias y exponenciales de `tender.Exp`. Si no, arm64 y amd64 dan días distintos en el último decimal. Las huellas de cada demo lo vigilan.

```sh
go vet ./... && go test ./...
```

Cambiar algo aquí cambia todos los demos que lo usan: después de tocar un sistema, correr también las pruebas y las huellas de cada demo (`demos/demo-01/sim`, `demos/demo-02/sim`).
