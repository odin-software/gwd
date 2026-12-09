# La vista del Demo 2

El rincón de rocas en los Tucson Mountains ([[v-0012-el-encuadre-del-demo-2|V-0012]], [[v-0013-el-aspecto-del-demo-2|V-0013]]). Three.js, como el Demo 1, y con el mismo código para el cielo, las nubes y las cortinas de lluvia (se importan de `../../demo-01/vista/`).

- `servir.sh`: sirve `demos/` en http://127.0.0.1:8126/demo-02/vista/ y en la dirección de Tailscale (D-0018).
- `escena.js`: el terreno, las piedras, las plantas y la luz. Las cuatro cosas salen de `../contrato/lugar.json`.
- `sol.js`: el sol de Tucson, mientras no haya simulación.
- `main.js`: la cámara, el cielo y el cuadro. Parámetros: `?fecha=2026-07-20&hora=09:30&ritmo=60&nubes=0.2&viento=8`; para mirar de otro lado, `?ojo=x,y,z&mirada=grados&cabeceo=grados&ancho=grados`.
- `herramientas/lugar.py`: arma `lugar.json` y cuenta las horas de sol de cada cosa.
- `herramientas/capturar.mjs`: capturas a varias horas; `--evaluar='vista.horasDeSol("grieta","2026-06-21")'` compara lo dibujado con el archivo.
