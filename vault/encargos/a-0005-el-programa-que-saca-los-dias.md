---
tipo: encargo
numero: a-0005
fecha: 2026-12-11
de: arquitecto
para: chief-of-staff
estado: abierto
---

# Encargo a-0005 — El programa que saca los días de la portada

## Qué se pide

Lo que dice [[a-0005-los-dias-de-la-portada|A-0005]] (de [[d-0033-la-portada-es-un-mundo|D-0033]]): un comando que escribe días de Santo Domingo en archivos, y que el workflow de la landing los saque antes de construirla.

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
