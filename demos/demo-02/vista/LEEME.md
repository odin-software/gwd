# La vista del Demo 2

El rincón de rocas en los Tucson Mountains ([[v-0012-el-encuadre-del-demo-2|V-0012]], [[v-0013-el-aspecto-del-demo-2|V-0013]]). Three.js. El cielo, las nubes y las cortinas de lluvia son piezas del motor, en `motor/vista/` ([[a-0002-el-motor-aparte-de-los-demos|A-0002]]); se importan como `/motor/vista/...`.

- **Abrirla:** la sirve `gwd` en `/demos/demo-2/`, junto con su simulación (D-0034, A-0008). Con `gwd -local` desde la raíz (el comando está en `servidor/LEEME.md`): http://127.0.0.1:8120/demos/demo-2/ o, por Tailscale, http://100.97.89.53:8120/demos/demo-2/. Al guardar, el navegador recarga solo. En local, el panel trae los controles (órdenes que mueven el reloj para todos), la cámara libre y los rayos forzados; en público, solo el texto. La vista lo sabe por `window.GWD_LOCAL`, que `gwd` pone solo con `-local`.
- `escena.js`: el terreno, las piedras, las plantas y la luz. Las cuatro cosas salen de `lugar.json`, el del contrato, que `gwd` sirve a su lado.
- `fuente.js`: una sola fuente, el Demo 2 que corre (`estado` y `flujo`, con rutas relativas a la página; las órdenes por `orden`, solo en local).
- `lagartos.js`: los lagartos, **provisionales** (formas simples) hasta que se decida el elemento.
- `sol.js`: el sol de Tucson.
- `main.js`: la cámara, el cielo y el cuadro. Parámetros: `?fecha=2026-06-15&hora=09:30&ritmo=60` (solo en local; son órdenes: le cambian el reloj a todos), `?rayos=lejos|cerca` (solo en local), `?panel=0`; para mirar de otro lado, `?ojo=x,y,z&mirada=grados&cabeceo=grados&ancho=grados`.
- `herramientas/lugar.py`: arma `lugar.json` y cuenta las horas de sol de cada cosa.
- `herramientas/capturar.mjs`: capturas a varias horas, con `gwd -local` (la dirección sale de `GWD_VISTA`, por defecto http://127.0.0.1:8120/demos/demo-2/); `--evaluar='vista.horasDeSol("grieta","2026-06-21")'` compara lo dibujado con el archivo.
