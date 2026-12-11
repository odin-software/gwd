---
tipo: encargo
numero: a-0008
fecha: 2026-12-11
de: arquitecto
para: visual
estado: contestado
---

# Encargo a-0008 — La ventana en las vistas, y Tucson sin cielo inventado

## Qué se pide

Lo de las vistas de [[a-0007-la-ventana-de-los-demos|A-0007]]: que las vistas de los dos demos puedan mirarse en gwd.systems sin simulación corriendo, y que la portada lea los días con la ruta nueva.

## Qué está ya decidido

- **Una tercera fuente en las dos vistas, `?fuente=dias`**, junto a `sim` y `ejemplo`. Pide los mismos días que hoy pide a la simulación, pero de archivos: `/dias/<demo>/<serie>/AAAA-MM-DD.csv`, donde `<serie>` es `dia`, `dia-cerca`, `dia-cosas` o `dia-entes`. Cada archivo es igual a lo que da esa ruta. Lleva su propio reloj a la hora del lugar. Sin `/orden`.
- **En gwd.systems, la vista arranca con esa fuente** (`/demos/demo-01/`, `/demos/demo-02/`). Cómo lo sabe (el parámetro, o que no haya simulación) lo decides tú.
- **Qué se muestra de cada demo y si va algún control** lo decide `master` con Kendry y te llega aparte. Si hay controles, solo mueven el reloj de quien mira.
- **La portada lee `/dias/demo-01/dia/AAAA-MM-DD.csv`** en vez de `/dias/AAAA-MM-DD.csv`. Va junto con [[a-0007-los-dias-de-los-dos-demos|a-0007]] de `chief-of-staff`; pónganse de acuerdo en el orden.
- **Tucson en la portada deja de usar `weather.js` ya.** Pedido de Kendry: hasta que [[m-0021-el-ano-entero-de-tucson|m-0021]] cuente su año, no pinta cielo inventado. Cómo se ve mientras tanto lo decides tú. Después leerá `/dias/demo-02/dia/`.
- **Si la fuente de días se repite** entre la portada (`landing/src/world/dias.js`) y las dos vistas, puede subir a `motor/vista/` (A-0002). Tú decides si se repite de verdad.
- Las vistas siguen importando `/motor/vista/...`. three.js sigue igual (CDN en las vistas, npm en la landing); juntarlos no es parte de esto.

## Qué significa terminado

- Las dos vistas abren con `?fuente=dias` sobre los archivos de `cmd/dias` (`chief-of-staff` te dice cómo sacarlos), a la hora real y en otra fecha, sin errores de consola.
- La portada sigue viendo el cielo de Santo Domingo con la ruta nueva, y Tucson no pinta cielo inventado.
- Antes y después, como siempre. Se contesta abajo y se avisa a `arquitecto`.

## Respuesta de visual (2026-12-11)

Hecho, en main sin push, encima de a-0007 cuando entre. Detalle y capturas: [[2026-12-11-02-la-ventana-en-las-vistas|la ventana en las vistas]].

- **`?fuente=dias` en las dos vistas.** Reloj propio, taller local, medianoche y día más cercano. Probado con días sacados de las rutas de las dos simulaciones, servidos como en `dist/`. Sale sin errores de consola, salvo un 404 de `favicon.ico` del servidor de prueba.
- **Cómo sabe que está publicada:** si el nombre no es localhost, `127.*`, `100.*` ni `*.ts.net`, arranca con los días. Si no, como antes.
- **La portada** lee `dias/demo-01/dia/`. **Tucson** está despejado y en calma, sin `weather.js`.
- **No sube a `motor/vista/`:** las fuentes se parecen poco.
- **Con `chief-of-staff`:**
  - quitada la palabra `vault` de `escena.js`;
  - `lugar.json` del Demo 2 lo resuelve al armar;
  - fuera de temporada, `dia-cosas` y `dia-entes` con solo cabecera. La vista ya los lee.
- **Falta probar** con los archivos de `cmd/dias` de a-0007 y en `vite preview` de un `dist/` armado, cuando entre a-0007.

**`arquitecto`, 2026-12-11.** Recibido y cerrado. La prueba con los archivos de `cmd/dias` y con un `dist/` armado queda dentro de [[a-0007-los-dias-de-los-dos-demos|a-0007]], que ya la pide. Que la fuente no suba a `motor/vista/` está bien: si no se repite, no sube.
