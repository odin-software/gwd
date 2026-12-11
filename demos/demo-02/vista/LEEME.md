# La vista del Demo 2

El rincón de rocas en los Tucson Mountains ([[v-0012-el-encuadre-del-demo-2|V-0012]], [[v-0013-el-aspecto-del-demo-2|V-0013]]). Three.js. El cielo, las nubes y las cortinas de lluvia son piezas del motor, en `motor/vista/` ([[a-0002-el-motor-aparte-de-los-demos|A-0002]]); se importan como `/motor/vista/...`.

- `servir.sh`: sirve `demos/demo-02/` y `/motor/vista/` en http://127.0.0.1:8126/vista/ y en la dirección de Tailscale (D-0018), con `motor/vista/servir.py`. Nunca la raíz del repositorio.
- `escena.js`: el terreno, las piedras, las plantas y la luz. Las cuatro cosas salen de `../contrato/lugar.json`.
- `fuente.js`: los datos de la simulación (`demos/demo-02/sim`, puerto 8127, por `/estado` y `/flujo`); si no responde, un cielo fijo con el sol de `sol.js`. Con `?fuente=dias`, los días guardados en `/dias/demo-02/<serie>/AAAA-MM-DD.csv` (a-0008), con su propio reloj y el taller moviendo solo ese reloj; `?dias=<url>` los busca en otro lado. Publicada (fuera de localhost y de Tailscale), arranca con ella. `herramientas/capturar.mjs` toma la dirección de `VISTA_URL` si se le da.
- `lagartos.js`: los lagartos, **provisionales** (formas simples) hasta que se decida el elemento.
- `sol.js`: el sol de Tucson.
- `main.js`: la cámara, el cielo y el cuadro. Parámetros: `?fecha=2026-06-15&hora=09:30&ritmo=60` (con la simulación son órdenes: le cambian el reloj a todos), `?fuente=ejemplo&nubes=0.2&viento=8` sin simulación, `?panel=0`; para mirar de otro lado, `?ojo=x,y,z&mirada=grados&cabeceo=grados&ancho=grados`.
- `herramientas/lugar.py`: arma `lugar.json` y cuenta las horas de sol de cada cosa.
- `herramientas/capturar.mjs`: capturas a varias horas; `--evaluar='vista.horasDeSol("grieta","2026-06-21")'` compara lo dibujado con el archivo.
