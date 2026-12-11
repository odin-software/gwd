# Demo 1 — La vista

La vista del Demo 1: la azotea de Santo Domingo mirando al noroeste, en Three.js. La dueña es la sesión `visual`. Qué tiene que verse y por qué está en `vault/visual/demo-01/direccion.md`.

## Abrirla

**Con la simulación** (lo normal): levántala con `../sim/servir.sh` y abre http://127.0.0.1:8124/vista/ o, por Tailscale, http://rambo-studio.taila7c6cd.ts.net:8124/vista/. La simulación sirve la vista ella misma. El panel le manda sus órdenes (pausa, velocidad, fecha y la línea del día), y todos los que miran ven el mismo reloj.

**Con el día de ejemplo**, para trabajar un elemento sin la simulación:

```sh
./servir.sh
```

Después abre http://127.0.0.1:8123/vista/ en el navegador. Si la máquina tiene Tailscale, `servir.sh` escucha también en su dirección de Tailscale y la imprime al arrancar (en el Studio, http://rambo-studio.taila7c6cd.ts.net:8123/vista/), para verla desde la laptop o el celular. Nunca escucha en `0.0.0.0` ([[d-0018-lo-que-se-prueba-se-ve-por-tailscale|D-0018]]). Se sirven la carpeta `demos/demo-01` (la vista lee el día de ejemplo en `../contrato/`) y las piezas de vista del motor en `/motor/vista/`, con `motor/vista/servir.py`; nunca la raíz del repositorio. Three.js se carga de jsDelivr, así que hace falta internet.

Mueve el ratón para que aparezca el panel del taller. La línea del día se arrastra.

Parámetros en la dirección, para pruebas:

| Parámetro | Qué hace |
|---|---|
| `?hora=15:40` | Empieza a esa hora. Sin él, empieza a la hora real de Santo Domingo. |
| `?ritmo=60` | Velocidad inicial. `ritmo=0` empieza en pausa. |
| `?panel=0` | Sin panel. `panel=1` lo muestra desde el inicio. |
| `?fuente=sim`, `?fuente=ejemplo` o `?fuente=dias` | De dónde salen los datos. Sin él: la simulación si responde en el mismo servidor; si no, el día de ejemplo. Publicada (fuera de localhost y de Tailscale), los días guardados en `/dias/demo-01/<serie>/AAAA-MM-DD.csv` (a-0008), con su propio reloj; `&dias=<url>` los busca en otro lado. `&sim=http://127.0.0.1:8124` apunta a una simulación en otro servidor. |
| `?fecha=2026-09-27` | Con la simulación, salta a esa fecha. Con la simulación, `fecha`, `hora` y `ritmo` se le mandan como órdenes: cambian su reloj para todos. |
| `?sombras=0` | Sin las sombras de las nubes, para comparar. |
| `?viento=25` | Fuerza el viento (km/h) en copas, palmas y ropa. Para comparar. |
| `?copas=viejas` | Las copas sin pintar. Para comparar. |
| `?mojado=0.5` | Fuerza qué tan mojado está el muro; con `&secando=1`, como si se estuviera secando. Para comparar. |

## Capturas

Con la vista servida:

```sh
node herramientas/capturar.mjs <carpeta> [08:00 12:00 ...] [--panel] [--fps] [--escala=2] [--tamano=1600x900]
```

Con la simulación: `--extra='fuente=sim&sim=http://127.0.0.1:8124&fecha=2026-09-27'` (ojo: mueve su reloj). Usa Chrome sin ventana, espera a que la vista pinte y avisa si la página tuvo errores. De vez en cuando Chrome sin ventana devuelve una captura negra: se repite. `--extra=sombras=0` agrega parámetros a la dirección. `--fps` mide los cuadros por segundo y `--escala=2` simula una pantalla retina. Sin horas, captura siete momentos del día de ejemplo.

## Los archivos

| Archivo | Qué hace |
|---|---|
| `main.js` | Arranca todo; el reloj; pinta cada cuadro con los datos del momento |
| `fuente.js` | De dónde salen los datos: la simulación (días enteros por `/dia` y `/dia-cerca`, el reloj por `/flujo`, las órdenes por `/orden`) o el día de ejemplo |
| `datos.js` | Lee un día en CSV (el de ejemplo o el de la simulación) y da los datos del contrato en cualquier minuto, interpolados; también `lluvia_cerca` |
| `escena.js` | La escena: la azotea, el muro, la ciudad, la arboleda y las palmas, las montañas medidas y las luces |
| `/motor/vista/cielo.js` | El fondo del cielo y los colores de cada momento |
| `/motor/vista/nubes.js` | Las nubes: una capa que el shader del cielo atraviesa paso a paso, con ruido 3D y sombra propia |
| `/motor/vista/cortina.js` | La lluvia vista de lejos: una cortina por aguacero (la de aquí y las de `lluvia_cerca`), dentro del cielo y delante de las montañas |
| `lluvia.js` | Las rayas de lluvia, solo cerca |
| `copas.js` | Las copas pintadas como masas (Gauguin), las ráfagas que las aclaran y las palmas peinadas |
| `ropa.js` | La ropa tendida en algunas azoteas, que se abre con el viento |
| `mojado.js` | El muro mojado: el dato `mojado`, repartido en gotas, franjas y parches |
| `taller.js` | El panel del taller |

## Estado

Es una **maqueta**: la escena en bloques, para probar el encuadre y la luz. Nada de esto es la forma final. Cada elemento se trabaja después, uno a la vez, con su ficha en `vault/visual/demo-01/elementos/`.
