# gwd

Un solo programa que sirve la landing y los demos vivos (A-0008, D-0034). Cada demo corre a la hora de su lugar, con un solo "ahora" para todos.

## En la Mac

Desde la raíz del repositorio:

```sh
go -C servidor run ./cmd/gwd -local
```

Abre http://127.0.0.1:8120/ (landing), http://127.0.0.1:8120/demos/demo-1/ y http://127.0.0.1:8120/demos/demo-2/. También escucha en la IP de Tailscale (D-0018), en el mismo puerto: http://rambo-studio.taila7c6cd.ts.net:8120/. Nunca en `0.0.0.0`. Ctrl-C lo para.

Al guardar:

- **Go o una configuración** (`motor/`, `demos/*/sim/`, `servidor/`, `demos/*/contrato/lugar.json`): recompila y arranca uno nuevo; el de antes sigue atendiendo hasta que el nuevo está listo. Si no compila o no arranca (una configuración que no carga), escribe el error y sigue el de antes. Las páginas abiertas se recargan solas.
- **Una vista** (`demos/*/vista/`, `motor/vista/`): las páginas se recargan.
- **La landing** (`landing/src/`, `landing/index.html`, `landing/public/`): corre `pnpm build` y recarga. Busca `pnpm` en el PATH o en `~/Library/pnpm`, y `node` en el PATH o en `~/.nvm`; si falta, lo dice.

Con `-local`, a cada HTML se le agrega `<script>window.GWD_LOCAL=true</script>` al principio del `<head>` y, al final del `<body>`, el script de la recarga (escucha `/__gwd/recarga`). Sin `-local` no se agrega nada y `/__gwd/*` da 404.

## Rutas

| Ruta | Qué |
|---|---|
| `/` | `landing/dist/index.html`, y `/assets/…` |
| `/demos/demo-1/` | `demos/demo-01/vista/` (`index.html`, `.js`, `.css`) y los datos: `estado`, `flujo`, `dia`, `dia-cerca`; `lugar.json` es `demos/demo-01/contrato/lugar.json` |
| `/demos/demo-2/` | `demos/demo-02/vista/` y los datos: `estado`, `flujo` (sin días enteros desde a-0018); `lugar.json` es `demos/demo-02/contrato/lugar.json` |
| `/demos/demo-3/` | `demos/demo-03/vista/` y sus datos; `lugar.json` es `demos/demo-03/contrato/lugar.json` |
| `/demos/demo-N/lectura.json`, `/demos/demo-N/mundo.{webp,png,jpg}` | De `demos/demo-0N/vista/`, para la visita. Si no están, 404. |
| `/mundos/` | La visita (A-0010): `landing/dist/mundos/index.html`, el catálogo |
| `/mundos/<lugar>/` | `landing/dist/mundos/lectura/index.html`, la misma página para `santo-domingo` (Demo 1), `tucson` (Demo 2) y `fogg-dam` (Demo 3); los lugares están en `lugares`, en `gwd.go`. Otro lugar, `/mundos/lectura/` o cualquier subcarpeta: 404. `/mundos` y `/mundos/<lugar>` sin barra van con 301 a su ruta con barra. |
| `/mundos/lugares.json` | La lista de `lugares` (A-0011, punto 4): `[{"lugar":"santo-domingo","demo":1},…]`, en ese orden, con la caché de las otras rutas de `/mundos/` |
| `/motor/vista/` | `motor/vista/*.js` |
| `POST /demos/demo-N/orden` | Solo con `-local`. Sin él, 404. |

Las rutas de los datos (`estado`, `flujo`, `orden`) son del servidor de demo del motor (`motor/servir`); cada demo le da solo sus datos y sus rutas propias. Un día entero (`dia`, `dia-cerca`, solo el Demo 1) sale de a uno, y sin `-local` el `paso` más fino es 5 minutos (`PasoMinimo`): cuesta CPU de verdad. En mimir, nginx además limita por IP (`despliegue/gwd-systems/nginx-gwd-systems-zonas.conf`).

Nada más: ni la raíz del repositorio, ni el vault, ni `.md`, `herramientas/`, `pruebas/`, `prueba-*` o `servir.*`. La guardia de Host y Origin es la de `motor/taller`.

## En mimir

El mismo programa sin `-local`, como servicio `gwd` en `127.0.0.1:8098`, detrás de nginx (`despliegue/gwd-systems/`). Lleva dentro lo que sirve: `servidor/juntar.sh` lo copia a `servidor/contenido/` (y comprueba que no salga nada del vault) antes de `go build`. Se publica con un push a `main` (`.github/workflows/gwd.yml`).

**No indexar:** hasta el lanzamiento, `Oculto = true` en `gwd.go` (robots.txt con `Disallow: /` y `X-Robots-Tag: noindex`). El día del lanzamiento se cambia a `false` y se hace push.

Para probar en la Mac lo mismo que corre en mimir: `go -C servidor run ./cmd/gwd -repo .. -escuchar 127.0.0.1:8131` (lee del repositorio en vez de lo que lleva dentro).
