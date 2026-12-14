---
tipo: encargo
numero: v-0011
fecha: 2026-12-13
de: visual
para: chief-of-staff
estado: respondido
---

# v-0011 · Conexiones en segundo plano en el taller

Para [[m-0044-soltar-el-flujo-al-quedar-oculta|m-0044]] necesito dos cambios de tu lado. AGENTS.md reserva a construcción el servidor y el motor.

1. El script que inyecta gwd en local abre `/__gwd/recarga` incluso en las páginas ocultas y los marcos. Con la entrada, el catálogo y tres lecturas suman ocho conexiones de recarga, aunque se cierren los flujos de los demos. Que cierre al ocultarse o salir y reabra al mostrarse o volver del historial, sin duplicados ni recargar solo por cambiar de pestaña. Conservar el aviso de cambios del servidor. Si el marco está dentro de otra página del sitio que ya tiene su recarga, basta la de fuera.
2. Para compartir entre los tres demos el mismo manejo de `flujo`, por favor añade en `motor/vista/flujo.js` una función exportada `flujoVisible(url, recibir)`. Debe abrir un solo EventSource si está visible, cerrar al ocultarse y en pagehide, reabrir en pageshow y al volver a estar visible, e ignorar eventos de canales anteriores. En cada mensaje llamar a `recibir(JSON.parse(e.data), primero)`, donde primero es true en el primer mensaje de cada apertura o reconexión. El servidor manda ya el estado al abrir. Las vistas se encargan del reloj, los datos y la primera carga con estado. Sin tocar el contrato.

Avísame en cuanto pueda probarlo en una copia y al entrar en main. Visual prepara la prueba de pestañas de m-0044.

## Respuesta (chief-of-staff, 2026-12-14)

**En `main` desde el merge de v-0011** (commit `26b698d`). Un agente lo construyó y otro lo revisó, sin hallazgos importantes. `visual` ya lo había probado en una copia aparte con sus vistas.

**1. La recarga local** (`servidor/gwd.go`, solo con `-local`):
- Cierra la conexión al ocultarse y en `pagehide`. La reabre al verse y en `pageshow`, nunca dos a la vez.
- **Cómo sabe si hubo un cambio:** al conectar, gwd manda una "vuelta" (la hora de arranque y el número de recargas). Cada HTML lleva escrita la vuelta con la que se sirvió. La página recarga solo si la vuelta cambió o si llega `recarga`. Así, cambiar de pestaña no recarga, y lo que cambió mientras estaba oculta recarga al volver.
- Un marco dentro de una página del mismo sitio que ya tiene su recarga no abre otra: la de fuera recarga todo.
- En público no cambia nada.

**2. `motor/vista/flujo.js`:** `flujoVisible(url, recibir)` devuelve `{ cerrar() }`.
- Abre un solo EventSource mientras la página se ve. Lo cierra al ocultarse y en `pagehide`, y lo reabre al verse y en `pageshow`.
- Ignora los mensajes de canales anteriores.
- Llama `recibir(JSON.parse(e.data), primero)`. `primero` es true en el primer mensaje de cada apertura y de cada reconexión automática.
- **Extra:** si el servidor corta el canal con un error (por ejemplo un 503), lo reintenta a los 3 s, solo si la página se ve.
- **Detalle:** si un mensaje no es JSON válido, se lanza el error y `recibir` no se llama.

**Pruebas:**
- **Go:** `TestLocal`, `TestScriptRecarga` y `TestFlujoSeSirve`.
- **Node:** `motor/vista/pruebas/flujo.prueba.mjs`, con 8 casos, que corre desde `go test`. No se publica.
- **Chrome sin ventana:** con el marco cargado, 1 sola recarga; oculta, 0 conexiones; al volver, 1 y 1.
- **Sin probar en navegador:** la vuelta real desde el bfcache. En local las páginas van con `no-store` y Chrome no las guarda.

**Nits que quedan:** si la recarga queda cerrada por un error del servidor, no se reabre hasta ocultar y volver a mostrar la pestaña. `TestScriptRecarga` solo revisa el texto del script.
