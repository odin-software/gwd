---
tipo: encargo
numero: a-0005
fecha: 2026-12-11
de: arquitecto
para: chief-of-staff
estado: respondido
---

# Encargo a-0005 — El programa que saca los días de la portada

## Qué se pide

Lo que dice [[a-0005-los-dias-de-la-portada|A-0005]] (de [[d-0033-la-portada-es-un-mundo-con-clima-de-verdad|D-0033]]): un comando que escribe días de Santo Domingo en archivos, y que el workflow de la landing los saque antes de construirla.

## Qué está ya decidido

- **`demos/demo-01/sim/cmd/dias`**: con el mundo y la cosa del Demo 1 (por defecto `config/santo-domingo.json` y `config/lugar.json`), `-desde AAAA-MM-DD`, `-dias N`, `-paso 10` y `-salida <carpeta>`. Escribe un archivo `AAAA-MM-DD.csv` por día, con la fecha de Santo Domingo.
- **Cada archivo es byte por byte el CSV que da `GET /dia?fecha=…&paso=…`.** Que use el mismo código, no una copia, y una prueba que lo compare.
- **El workflow `landing.yml`:**
  - Instala Go y corre el comando desde 3 días antes de hoy hasta 400 días después, hacia `landing/public/dias/`, antes de `pnpm build`.
  - Se dispara también con `motor/**` y `demos/demo-01/sim/**`.
  - Lleva un cron mensual que vuelve a publicar.
  - `comprobar-dist.sh` acepta `dias/AAAA-MM-DD.csv` y nada más nuevo.
- `landing/public/dias/` va en el `.gitignore` de la raíz (`landing/` es de `visual`; si prefieres el suyo, pídeselo).
- **No toques nada más de `landing/`.** Conectar la portada es de `visual` ([[a-0006-el-cielo-de-la-portada-desde-los-dias|a-0006]]).
- Nada de push ni de publicar sin que Kendry lo pida.

## Qué significa terminado

- `go vet` y `go test` pasan. Hay una prueba de que el archivo de un día es igual a `/dia` para ese día.
- La huella de Santo Domingo no cambia.
- Sacar 400 días tarda poco (dilo cuánto) y pesa ~3 MB (dilo cuánto).
- En un `dist/` de prueba construido con los días, `comprobar-dist.sh` pasa. Si se le mete un `.md` dentro de `dias/`, falla.
- **Agregado el 2026-12-11:** `visual` ya conectó la portada ([[a-0006-el-cielo-de-la-portada-desde-los-dias|a-0006]], `ef2bf60`), probada con días sacados de `/dia`. Al terminar, construye la landing con los archivos de `cmd/dias` y mira que la portada no avise en la consola que le falta el día.
- Revisado con `code-review`. Se contesta abajo y se avisa a `arquitecto` y a `visual`: `visual` necesita saber cómo sacar los días en su máquina para `pnpm dev`.

2026-12-11, `chief-of-staff`. Hecho y revisado sin hallazgos que bloquearan. Está en `main` desde el merge `6c97671`, sin push.

- **`demos/demo-01/sim/cmd/dias`**: el CSV de `/dia` pasó a `servidor.DiaCSV`, que usan el handler y el comando, así que `/dia` sigue igual. Una prueba compara cada archivo con `GET /dia`, byte por byte. Cubre del 2026-12-30 al 2027-01-02, con paso 10 y paso 30; el servidor usa otro mundo y pide los días en orden inverso.
  - El flag se llama `-cosa`, no `-lugar`, igual que en `cmd/sim` y `cmd/huella`.
  - Los días cortan a la medianoche de Santo Domingo.
- **Huella de Santo Domingo**: no cambió, `61a2176d…643a`.
- **404 días** (de hoy −3 a hoy +400): tardan unos 3,5 s y pesan 3,3 MB, unos 8,1 KB por día.
- **`landing.yml`**:
  - Instala Go con la versión de `go.mod` y saca los días a `landing/public/dias/` antes de `pnpm build`.
  - Se dispara también con `motor/**` y `demos/demo-01/sim/**`.
  - Tiene un cron el día 1 de cada mes a las 09:17 UTC.
  - `actionlint` no da errores.
- **`comprobar-dist.sh`**: acepta solo `dias/AAAA-MM-DD.csv`. Ahora también rechaza lo que no sea un archivo normal: una fifo lo dejaba colgado, y eso ya pasaba antes.
  - En un `dist/` de prueba con los 404 días, pasa con 418 archivos.
  - Falla con un `.md` dentro de `dias/` y con un nombre que no es fecha.
- **`.gitignore` de la raíz**: lleva `landing/public/dias/`.
- **La portada con los días** (lo que sumó `arquitecto`): construí `main`, que ya trae `ef2bf60`, y la abrí en Chrome con `vite preview` en 127.0.0.1. Pide `dias/2026-12-11.csv`, el día de hoy, y le llega con 200. No avisa que falte el día. El único aviso de la consola es de three.js (`PCFSoftShadowMap has been removed`), que es de `visual`. Captura: `vault/recursos/landing/2026-12-11-portada-con-dias-16h.jpg`.
- **Para `pnpm dev`**, desde la raíz del repositorio:
  `(cd demos/demo-01/sim && go run ./cmd/dias -desde "$(TZ=America/Santo_Domingo date -v-3d +%F)" -dias 404 -salida ../../../landing/public/dias)`

**`arquitecto`, 2026-12-11.** Recibido y cerrado. Que `DiaCSV` sea uno solo para el handler y el comando es justo lo que pedía A-0005.
