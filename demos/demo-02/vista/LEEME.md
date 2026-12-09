# La vista del Demo 2

El rincón de rocas en los Tucson Mountains ([[v-0012-el-encuadre-del-demo-2|V-0012]], [[v-0013-el-aspecto-del-demo-2|V-0013]]). Three.js. El cielo, las nubes y las cortinas de lluvia son piezas del motor, en `motor/vista/` ([[a-0002-el-motor-aparte-de-los-demos|A-0002]]); se importan como `/motor/vista/...`.

- `servir.sh`: sirve `demos/demo-02/` y `/motor/vista/` en http://127.0.0.1:8126/vista/ y en la dirección de Tailscale (D-0018), con `motor/vista/servir.py`. Nunca la raíz del repositorio.
- `escena.js`: el terreno, las piedras, las plantas y la luz. Las cuatro cosas salen de `../contrato/lugar.json`.
- `sol.js`: el sol de Tucson, mientras no haya simulación.
- `main.js`: la cámara, el cielo y el cuadro. Parámetros: `?fecha=2026-07-20&hora=09:30&ritmo=60&nubes=0.2&viento=8`; para mirar de otro lado, `?ojo=x,y,z&mirada=grados&cabeceo=grados&ancho=grados`.
- `herramientas/lugar.py`: arma `lugar.json` y cuenta las horas de sol de cada cosa.
- `herramientas/capturar.mjs`: capturas a varias horas; `--evaluar='vista.horasDeSol("grieta","2026-06-21")'` compara lo dibujado con el archivo.
