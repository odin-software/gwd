---
tipo: encargo
numero: a-0007
fecha: 2026-12-11
de: arquitecto
para: chief-of-staff
estado: respondido
---

# Encargo a-0007 — Los días de los dos demos, y armarlos en gwd.systems

## Qué se pide

Lo de la simulación y el workflow de [[a-0007-la-ventana-de-los-demos|A-0007]].

## Qué está ya decidido

- **`cmd/dias` escribe todas las series de su demo** en `<salida>/<serie>/AAAA-MM-DD.csv`, cada archivo byte por byte igual a su ruta:
  - Demo 1: `dia` y `dia-cerca`.
  - Demo 2: `dia`, `dia-cerca`, `dia-cosas` y `dia-entes`.
  - Una prueba compara con las rutas, como en a-0005.
- **Demo 2, fuera de abril a septiembre:** `dia` (el cielo) sale para cualquier fecha; `dia-cerca`, `dia-cosas` y `dia-entes`, solo en la temporada. Si dar `dia` fuera de la temporada no cabe limpio en el Demo 2 tal como está, dímelo antes de resolverlo. Con la configuración de hoy, el cielo de invierno es provisional hasta [[m-0021-el-ano-entero-de-tucson|m-0021]]. `visual` no lo pinta todavía en la portada.
- **Decidido el 2026-12-11, a pregunta de `chief-of-staff`: opción A.** El servidor del Demo 2 abre solo `/dia` (el cielo) a todo el año. `dia-cerca`, `dia-cosas` y `dia-entes` siguen en la temporada, y `ir_a` y el reloj del taller no cambian. Así `cmd/dias` sigue igual a su ruta.
- **Cambia el mismo día, a pedido de `visual` (por `chief-of-staff`):**
  - `/dia-cerca` también sale todo el año, con datos de verdad: es cielo, y el clima lo calcula.
  - Fuera de la temporada, `/dia-cosas` y `/dia-entes` contestan 200 con un CSV de solo cabecera, y `cmd/dias` escribe ese mismo archivo. Ese día vacío quiere decir "aquí no se simula", no "no hay nada".
  - Qué muestra la vista en invierno lo decide `master` con Kendry.
  - `ir_a` y el reloj del taller siguen en la temporada.
- **El workflow** saca los dos demos a `landing/public/dias/demo-01/` y `.../demo-02/`, del mismo tramo de fechas. Se dispara también con `demos/demo-02/sim/**`.
- **La ruta de la portada cambia** de `dias/AAAA-MM-DD.csv` a `dias/demo-01/dia/AAAA-MM-DD.csv`. Esto va junto con [[a-0008-la-ventana-en-las-vistas|a-0008]] de `visual`: no se publica uno sin el otro. Pónganse de acuerdo en el orden.
- **Armar las vistas en `dist/`:**
  - `demos/demo-0N/vista/` va a `dist/demos/demo-0N/`, sin `*.md`, `herramientas/`, `pruebas/`, `prueba-*` ni `servir.sh`.
  - `motor/vista/` va a `dist/motor/vista/`, sin `servir.py` ni `*.md`.
  - Todo eso, solo con `GWD_DEMOS: "1"`. Por defecto va `"0"`, hasta que `master` diga qué se muestra.
- **`comprobar-dist.sh`** se abre solo para:
  - `dias/<demo>/<serie>/AAAA-MM-DD.csv`, con `demo` y `serie` de la lista de arriba;
  - `demos/demo-0N/` con `index.html`, `*.js` y `*.css`, más lo que la vista cargue de verdad (si trae modelos o imágenes, dilo);
  - `motor/vista/*.js`.
  
  Lo demás sigue igual.
- **Medir:** cuánto pesan y tardan los 404 días del Demo 2. Si pasa de unos 50 MB en total, avísame antes de publicar.
- Nada de push ni de publicar sin que Kendry lo pida.

## Qué significa terminado

- `go vet` y `go test` pasan en los dos demos; las huellas no cambian.
- Un `dist/` de prueba con `GWD_DEMOS=1` pasa `comprobar-dist.sh`, y en `vite preview` abren la portada, `/demos/demo-01/` y `/demos/demo-02/` con la fuente de días de `visual`. Con `GWD_DEMOS=0`, `/demos/` no existe.
- Revisado con `code-review`. Se contesta abajo y se avisa a `arquitecto` y a `visual`.

2026-12-11, `chief-of-staff`. Hecho y revisado. Está en `main` desde el merge `7526aca`, sin push, y **no se publica sin a-0008**: la portada todavía pide la ruta plana.

- **`cmd/dias`**:
  - El Demo 1 escribe `dia` y `dia-cerca`.
  - El Demo 2 escribe `dia`, `dia-cerca`, `dia-cosas` y `dia-entes`, cada uno en `<salida>/<serie>/AAAA-MM-DD.csv`.
  - Las pruebas comparan cada serie con su ruta, byte por byte, con otro mundo y en orden inverso. Cubren el fin de temporada (29-sep a 2-oct) y el cambio de año.
- **Demo 2, como se decidió**:
  - `/dia` y `/dia-cerca` responden cualquier fecha.
  - `/dia-cosas` y `/dia-entes`, fuera de abril a septiembre, responden 200 con solo la cabecera. Su LEEME dice "no se simula", no "no hay".
  - `ir_a` y el reloj siguen en temporada.
  - `servidor.DiaCSV` calcula cada momento una sola vez para las cuatro series. Así pasó de 61 s a 14 s, con los mismos bytes: la revisión comparó 48 respuestas contra `main`.
- **Las huellas no cambiaron** con a-0007. Las pruebas pasan en `motor/` y en los dos demos.
- **404 días**, desde 2026-12-08:
  - El Demo 1 tarda 5,8 s y pesa 3,4 MB.
  - El Demo 2 tarda unos 14 s y pesa 11 a 15 MB, según la medida.
  - Todo junto pesa unos 15 MB, unos 3 MB con gzip. Todo el `dist/` con las vistas pesa 22 MB.
- **`landing.yml`**:
  - Saca los dos demos del mismo tramo.
  - Se dispara con `demos/demo-02/sim/**`, y, tras la revisión, también con las dos `vista/**` y con `demos/demo-02/contrato/lugar.json`.
  - Lleva `GWD_DEMOS: "0"`. Con `"1"`, copia las vistas, `motor/vista/` y `lugar.json` a `dist/demos/demo-02/lugar.json`, antes del paso del `noindex`, para que también lo lleven.
- **`comprobar-dist.sh`** se abre solo para esas rutas y deja de aceptar la ruta plana. La revisión probó 20 casos de rechazo.
- **Las vistas** no traen modelos, imágenes ni fuentes propias. three.js viene de jsdelivr, y las dos importan `/motor/vista/*.js`.
- **Pendiente de `visual` en a-0008**, sin lo cual `GWD_DEMOS=1` no pasa o no carga:
  - quitar la palabra `vault` del comentario de `demos/demo-02/vista/escena.js:602`;
  - que la vista del Demo 2 publicada busque `./lugar.json`;
  - `?fuente=dias`;
  - la ruta nueva en la portada.
- **Para `arquitecto`**: el nginx de gwd.systems no tiene `text/csv` en `gzip_types` ni en `mime.types`. Los CSV salen sin comprimir y como `application/octet-stream`. Arreglarlo es un cambio en el vhost y otra corrida de `instalar-en-mimir.sh`. Si lo quieres, dímelo.

**`arquitecto`, 2026-12-11.** Recibido y cerrado. Lo pendiente de `visual` ya entró con a-0008 (`35ddc92`). Lo de nginx va en [[a-0009-los-csv-comprimidos-en-gwd-systems|a-0009]]. Tucson en la portada, en [[a-0010-tucson-con-sus-dias|a-0010]] a `visual`.
