# Demo 1 — La vista

La vista del Demo 1: la azotea de Santo Domingo mirando al noroeste, en Three.js. La dueña es la sesión `visual`. Qué tiene que verse y por qué está en `vault/visual/demo-01/direccion.md`.

## Abrirla

```sh
./servir.sh
```

Después abre http://127.0.0.1:8123/vista/ en el navegador. Se sirve la carpeta `demos/demo-01` entera porque la vista lee el día de ejemplo en `../contrato/`. Three.js se carga de jsDelivr, así que hace falta internet.

Mueve el ratón para que aparezca el panel del taller. La línea del día se arrastra.

Parámetros en la dirección, para pruebas:

| Parámetro | Qué hace |
|---|---|
| `?hora=15:40` | Empieza a esa hora. Sin él, empieza a la hora real de Santo Domingo. |
| `?ritmo=60` | Velocidad inicial. `ritmo=0` empieza en pausa. |
| `?panel=0` | Sin panel. `panel=1` lo muestra desde el inicio. |

## Capturas

Con la vista servida:

```sh
node herramientas/capturar.mjs <carpeta> [08:00 12:00 ...] [--panel] [--tamano=1600x900]
```

Usa Chrome sin ventana y avisa si la página tuvo errores. Sin horas, captura siete momentos del día de ejemplo.

## Los archivos

| Archivo | Qué hace |
|---|---|
| `main.js` | Arranca todo; el reloj; pinta cada cuadro con los datos del momento |
| `datos.js` | Lee el día de ejemplo y da los ocho datos del contrato en cualquier minuto. Cuando exista la simulación, es lo único que cambia. |
| `escena.js` | La escena: la azotea, el pretil, la ciudad, los árboles, las montañas medidas y las luces |
| `cielo.js` | El fondo del cielo y los colores de cada momento |
| `nubes.js` | Las nubes: racimos de esferas con base plana, en tres bandas de luz (V-0007) |
| `lluvia.js` | La lluvia |
| `taller.js` | El panel del taller |

## Estado

Es una **maqueta**: la escena en bloques, para probar el encuadre y la luz. Nada de esto es la forma final. Cada elemento se trabaja después, uno a la vez, con su ficha en `vault/visual/demo-01/elementos/`.
