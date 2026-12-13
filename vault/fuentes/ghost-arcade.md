---
tipo: fuente
fecha: 2026-12-12
sesion: master
---

# Ghost Arcade

Lo trajo Kendry el 2026-12-12, para proyectar el Demo 2 sobre una caja que tiene. Leído por `master` el mismo día en dos páginas: el [repositorio de la edición Community](https://github.com/riskcapital/ghost-arcade-community) y el [sitio del proyecto](https://ghostarcade.live/). No se instaló ni se probó.

## Qué es

Un programa de mapeo de proyección y VJ para presentaciones en vivo, hecho con Svelte, Three.js y Electron, de Justin Wood (Risk Capital Media). Corre en macOS, Windows y Linux. La edición Community tiene licencia AGPL-3.0.

## Lo que importa para GWD

- **Qué acepta como imagen:** video, imágenes, shaders, modelos 3D, SVG, texto y "escena de Three.js". **No dice** que acepte una página web, una dirección ni la captura de una ventana. Sin eso, un demo vivo no entra tal como está.
- **Cómo mapea:** mueve las esquinas de cada superficie, deforma con malla, recorta con máscaras, y maneja varias salidas y proyectores. No describe una herramienta propia para cajas; en el sitio se ve una caja de tres caras hecha moviendo esquinas.
- **Estado:** el repositorio Community está archivado desde el 18 de mayo de 2026, con 32 commits y 11 estrellas. El sitio ofrece dos programas, Studio y Pro, y dice que son gratis; el repositorio dice que Pro es de pago. Las dos páginas no coinciden.
- **Cuidado con la red:** al abrir levanta dos servidores, puertos 9001 y 9002, que escuchan en `0.0.0.0`. Choca con [[d-0018-lo-que-se-prueba-se-ve-por-tailscale|D-0018]].

## Lo que entra en vivo (segunda lectura, 2026-12-12)

Kendry señaló que las noticias del sitio hablaban de algo en vivo. Leídos el [blog](https://ghostarcade.live/blog), el [registro de cambios](https://ghostarcade.live/changelog) y la [guía de páginas de Three.js](https://ghostarcade.live/docs/contribute/threejs). Corrige lo dicho arriba: sí hay entradas vivas.

- **Datos en vivo (DataHub, Pro 2.3.0, 12 de diciembre de 2026).** Recibe datos de "any JSON API, a WebSocket or server-sent event stream, an MQTT broker", o de un archivo. Mueven controles, capas de datos y shaders. Son datos, no imagen. El `gwd` ya emite el mundo por ese mismo tipo de flujo.
- **Una página de Three.js como capa (Pro).** Un solo archivo HTML con todo adentro, de hasta 512 KB. Three.js lo pone el programa (revisión 184). No puede cargar nada de la red: "no fetch, textures, fonts or models from a URL". Pro abre la página en una ventana oculta y pasa sus cuadros.
- **Captura de ventana y de pantalla en macOS** (cambios de la 2.1.5, 21 de octubre de 2026). Sigue a la ventana si se mueve. Las páginas no dicen que sirva para mapear un navegador; es lectura de Claude que sí.
- **Cámaras, Kinect v1, y entrada por Spout** (Windows) y Syphon (Mac). Lo del NDI no coincide entre páginas.
- **No hay** capa de página web por dirección ni navegador embebido.

## Probado (2026-12-12)

`visual` empacó la prueba de lagartos y Kendry la proyectó en su caja con el programa ([[m-0028-la-prueba-de-lagartos-en-una-caja|m-0028]]). La capa de página de Three.js funciona; el programa abre una copia de la página por cada capa.

## Sin verificar

- Si la captura de ventana sirve para mapear una página nuestra corriendo en el navegador.
- Si los datos del DataHub pueden llegar a una página de Three.js cargada como capa.
- Si la edición Studio, la que no pide tarjeta gráfica moderna, trae la capa de página y la captura.
- Si Studio o Pro reciben imagen por Syphon o NDI; las páginas solo hablan de salida.
