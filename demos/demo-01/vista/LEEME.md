# Demo 1 — La vista

La vista del Demo 1: la azotea de Santo Domingo mirando al noroeste, en Three.js. La dueña es la sesión `visual`. Qué tiene que verse y por qué está en `vault/visual/demo-01/direccion.md`.

## Abrirla

La sirve `gwd`, el servidor de GWD, en `/demos/demo-1/`, junto con su simulación (D-0034, A-0008). Se levanta con `gwd -local` desde la raíz (el comando está en `servidor/LEEME.md`) y se abre http://127.0.0.1:8120/demos/demo-1/ o, por Tailscale, http://100.97.89.53:8120/demos/demo-1/. Al guardar un archivo, el navegador recarga solo. El mismo servidor entrega Three.js desde `/motor/vista/three/`.

Hay una sola fuente: el Demo 1 que corre. La vista pide sus días enteros (`dia`, `dia-cerca`) y escucha su reloj (`flujo`), con rutas relativas a la página.

**En local** (`gwd -local`), el panel trae los controles: pausa, velocidad, fecha y la línea del día. Son órdenes (`orden`): cambian el reloj de la simulación para todos los que miran. **En público** no hay controles ni órdenes: el panel solo dice el momento y los datos. La vista lo sabe por `window.GWD_LOCAL`, que `gwd` pone en la página solo con `-local`.

Mueve el ratón para que aparezca el panel. En local, la línea del día se arrastra.

Parámetros en la dirección, para pruebas:

| Parámetro | Qué hace |
|---|---|
| `?fecha=2026-09-27`, `?hora=15:40` | Solo en local: salta a esa fecha y hora. Son órdenes: cambian el reloj para todos. |
| `?ritmo=60` | Solo en local: la velocidad (`ritmo=0`, en pausa). También es una orden. |
| `?panel=0` | Sin panel. `panel=1` lo muestra desde el inicio. |
| `?sombras=0` | Sin las sombras de las nubes, para comparar. |
| `?viento=25` | Fuerza el viento (km/h) en copas, palmas y ropa. Para comparar. |
| `?copas=viejas` | Las copas sin pintar. Para comparar. |
| `?mojado=0.5` | Fuerza qué tan mojado está el muro; con `&secando=1`, como si se estuviera secando. Para comparar. |

## Capturas

Con la vista servida:

```sh
node herramientas/capturar.mjs <carpeta> [08:00 12:00 ...] [--panel] [--fps] [--escala=2] [--tamano=1600x900]
```

Necesita `gwd -local`; la dirección sale de `GWD_VISTA` (por defecto http://127.0.0.1:8120/demos/demo-1/). Las horas son órdenes: mueven el reloj del demo. `--extra=fecha=2026-09-27` salta a otra fecha. Usa Chrome sin ventana, espera a que la vista pinte y avisa si la página tuvo errores. De vez en cuando Chrome sin ventana devuelve una captura negra: se repite. `--extra=sombras=0` agrega parámetros a la dirección. `--fps` mide los cuadros por segundo y `--escala=2` simula una pantalla retina. Sin horas, captura siete momentos del día en que esté la simulación.

## Los archivos

| Archivo | Qué hace |
|---|---|
| `main.js` | Arranca todo; el reloj; pinta cada cuadro con los datos del momento |
| `fuente.js` | De dónde salen los datos: el Demo 1 vivo (días enteros por `dia` y `dia-cerca`, el reloj por `flujo`, y solo en local las órdenes por `orden`) |
| `datos.js` | Lee un día en CSV (el de `dia`) y da los datos del contrato en cualquier minuto, interpolados; también `lluvia_cerca` |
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
