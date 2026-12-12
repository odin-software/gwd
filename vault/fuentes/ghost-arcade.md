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

## Sin verificar

- Si la capa "escena de Three.js" puede cargar una escena que lee datos en vivo.
- Si Studio o Pro reciben imagen por Syphon o NDI; las páginas solo hablan de salida.
