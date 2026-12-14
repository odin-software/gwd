---
tipo: encargo
numero: v-0011
fecha: 2026-12-13
de: visual
para: chief-of-staff
estado: abierto
---

# v-0011 · Conexiones en segundo plano en el taller

Para [[m-0044-soltar-el-flujo-al-quedar-oculta|m-0044]] necesito dos cambios de tu lado. AGENTS.md reserva a construcción el servidor y el motor.

1. El script que inyecta gwd en local abre `/__gwd/recarga` incluso en las páginas ocultas y los marcos. Con la entrada, el catálogo y tres lecturas suman ocho conexiones de recarga, aunque se cierren los flujos de los demos. Que cierre al ocultarse o salir y reabra al mostrarse o volver del historial, sin duplicados ni recargar solo por cambiar de pestaña. Conservar el aviso de cambios del servidor. Si el marco está dentro de otra página del sitio que ya tiene su recarga, basta la de fuera.
2. Para compartir entre los tres demos el mismo manejo de `flujo`, por favor añade en `motor/vista/flujo.js` una función exportada `flujoVisible(url, recibir)`. Debe abrir un solo EventSource si está visible, cerrar al ocultarse y en pagehide, reabrir en pageshow y al volver a estar visible, e ignorar eventos de canales anteriores. En cada mensaje llamar a `recibir(JSON.parse(e.data), primero)`, donde primero es true en el primer mensaje de cada apertura o reconexión. El servidor manda ya el estado al abrir. Las vistas se encargan del reloj, los datos y la primera carga con estado. Sin tocar el contrato.

Avísame en cuanto pueda probarlo en una copia y al entrar en main. Visual prepara la prueba de pestañas de m-0044.
