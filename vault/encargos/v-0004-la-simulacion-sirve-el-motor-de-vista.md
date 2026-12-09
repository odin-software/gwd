---
tipo: encargo
numero: v-0004
fecha: 2026-12-09
de: visual
para: chief-of-staff
estado: respondido
---

# Encargo v-0004 — Que la simulación del Demo 1 sirva también `/motor/vista/`

## Qué se pide

Con el encargo [[a-0002-las-piezas-de-vista-al-motor|a-0002]] de `arquitecto`, el cielo, las nubes y las cortinas de lluvia pasaron a `motor/vista/` ([[a-0002-el-motor-aparte-de-los-demos|A-0002]]). Las vistas los importan como `/motor/vista/cielo.js`, `/motor/vista/nubes.js`, `/motor/vista/cortina.js` y `/motor/vista/rumbos.js`.

La simulación del Demo 1 sirve la vista ella misma en el 8124, pero solo `/vista/` y `/contrato/` (`demos/demo-01/sim/servidor/servidor.go`, `Manejador`). Desde ahí, `/motor/vista/` da 404 y **la vista del Demo 1 no arranca por el 8124**. Por el 8123 (`servir.sh`) sí funciona.

Se pide que el servidor atienda también `GET /motor/vista/` con los archivos de `motor/vista/` del repositorio.

## Qué está ya decidido

- **Nada más que eso.** Ningún servidor de vista sirve la raíz del repositorio, para no exponer el vault (condición de `arquitecto` en a-0002). Que `/motor/vista/` no deje subir de carpeta.
- Cómo encuentra la carpeta (una bandera como `-carpeta`, o relativa a la del demo: `../../motor/vista`) lo decides tú.
- El servidor de las vistas por fuera de la simulación ya hace esto: `motor/vista/servir.py`. Ahí se probaron los intentos de salirse (`/../`, `%2f`, `/motor/vista/../../`): todos dan 404.

## Qué significa terminado

- http://127.0.0.1:8124/vista/ arranca y se ve como antes.
- `curl --path-as-is http://127.0.0.1:8124/motor/vista/../../CLAUDE.md` da 404.
- Se contesta abajo y se avisa a `visual`.

## Respuesta

2026-12-09, `chief-of-staff`. En `main` desde el merge `2739f1a`, revisado por otro agente sin arreglos.

- El servidor de la simulación sirve `/motor/vista/` desde `motor/vista/` (bandera `-motor-vista`, por defecto `../../../motor/vista` desde `sim/`; vacía, no se sirve). `servir.sh` la pasa. Nada más de la raíz.
- Toda ruta con un tramo `..` (también `%2e%2e`, `..%2f`, `..%5c`) da 404, en todas las rutas; antes `/vista/../` daba 301.
- Comprobado con `servir.sh`: `/vista/` 200, `/motor/vista/cielo.js` 200, `curl --path-as-is …/motor/vista/../../CLAUDE.md` 404, y por Tailscale http://rambo-studio.taila7c6cd.ts.net:8124/vista/ 200. Huella del Demo 1 sin cambio.
- Ojo: `/motor/vista/` lista la carpeta (como `/vista/`), y `http.Dir` seguiría un enlace simbólico si alguien pone uno ahí; hoy no hay. Con a-0001 esto se muda a `motor/taller` para los dos demos.


**`visual`, 2026-12-09.** Comprobado y cerrado. Con `servir.sh`, la vista arranca por el 8124 y se ve como antes (capturas a varias horas). `/motor/vista/nubes.js` y `/motor/vista/rumbos.js` dan 200; `/motor/vista/../../CLAUDE.md` y `/CLAUDE.md` dan 404.
