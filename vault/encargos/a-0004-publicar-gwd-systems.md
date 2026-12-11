---
tipo: encargo
numero: a-0004
fecha: 2026-12-11
de: arquitecto
para: chief-of-staff
estado: respondido
---

# Encargo a-0004 — Publicar gwd.systems

## Qué se pide

Dejar listo, y probado, lo que publica la landing (`landing/`) en gwd.systems, como dice [[a-0004-la-landing-vive-en-el-repositorio|A-0004]]. Se copia la manera de taller.odin.do (`~/dev/odin/taller/.github/workflows/deploy.yml` y `~/dev/odin/taller/despliegue/`), que ya funciona en `mimir`. Lo que solo Kendry puede hacer va en tu "Tu lista", junto y ya probado.

El Demo 2 se cerró el 2026-12-11, así que esto ya no espera ([[d-0032-la-landing-es-de-visual|D-0032]]).

## Qué está ya decidido

- **Dónde vive cada cosa:** el workflow en `.github/workflows/landing.yml`; lo de `mimir` en `despliegue/gwd-systems/`, en la raíz del repositorio y no dentro de `landing/` (`landing/` es de `visual`). Tiene que ser `instalar-en-mimir.sh` idempotente, `gwd-systems-deploy`, el vhost de nginx, el snippet de cabeceras y la llave pública `gh-actions-gwd-systems.pub`.
- **El workflow** corre con un push a `main` que toque `landing/**` o el propio workflow, y también a mano (`workflow_dispatch`). Hace `pnpm install --frozen-lockfile`, `pnpm audit --audit-level=high` y `pnpm build`, y entrega `dist/` con `ssh deploy@mimir.odin.do "gwd-systems $GITHUB_SHA $GITHUB_ACTOR"`.
- **Nada del vault sale.** Antes de entregar, un paso falla si `dist/` trae algo distinto de `index.html`, `assets/`, `robots.txt` y lo que el build de Vite deje a propósito. Sobre todo, falla con cualquier `.md` o con cualquier cosa que nombre `vault`.
- **Oculta a los buscadores hasta que Kendry diga "lanzamiento"**: `robots.txt` con `Disallow: /` y `noindex` en el HTML, con una variable `GWD_OCULTO: "1"` en el workflow, como `TALLER_OCULTO`. El contenido todavía no se ha trabajado con él.
- **En `mimir`:** el servicio se registra con `gh-deploy-registrar gwd-systems sitio gwd.systems` y la llave con `gh-deploy-key gwd-systems <pub> gwd-systems`, limitada a ese servicio. **No se toca `/usr/local/sbin/gh-deploy`.** `www.gwd.systems` redirige a `gwd.systems`, y el certificado cubre los dos.
- **El deploy se comprueba solo:** `/` da 200 `text/html`, un JS de `assets/` sale con su content-type, una ruta inventada da 404, y si algo falla queda la versión anterior en `.prev`.
- **Cache:** `assets/` inmutable (los nombres traen hash); el HTML se revalida.
- Ninguna sesión hace push ni crea secretos en GitHub sin que Kendry lo pida.

## Qué leer

- [[a-0004-la-landing-vive-en-el-repositorio|A-0004]] y su [[propuesta-donde-cae-la-landing|propuesta]], sobre todo "Lo que sale a gwd.systems".
- [[propuesta-que-se-despliega-y-donde|Qué se despliega y dónde]], para el marco. Espera a Kendry, pero esta parte, la página, ya está aprobada en A-0004.
- El `CLAUDE.md` global de Kendry, en "Estado de sistemas", para `gh-deploy`, las llaves y el sudo.

## Qué significa terminado

- El workflow y `despliegue/gwd-systems/` en `main`, revisados con `code-review` por otro agente.
- **Probado antes de dárselo a Kendry:**
  - el vhost pasa `nginx -t` en un contenedor;
  - `gwd-systems-deploy` publica un `dist/` real en una carpeta de prueba y su comprobación pasa, y falla si se le da un build roto;
  - la comprobación de `dist/` rechaza un `dist/` con un `.md` metido;
  - `shellcheck` limpio.
- La llave de deploy generada: la pública en el repositorio y la privada **solo** en tu "Tu lista", para que Kendry la ponga como secreto. No queda escrita en ningún archivo del repositorio.
- **"Tu lista" para Kendry, en el menor número de pasos:**
  1. DNS en Cloudflare, sin proxy: `gwd.systems` y `www` apuntando a `mimir`.
  2. Los dos secretos del repositorio: `DEPLOY_SSH_KEY` y `DEPLOY_KNOWN_HOSTS`.
  3. Un solo comando: `ssh -t mimir 'sudo bash ~/gwd-systems-despliegue/instalar-en-mimir.sh'`.
  4. El push que dispara el primer deploy.
- Después del primer deploy: comprobar https://gwd.systems y https://www.gwd.systems, ver que sale el `noindex`, y poner gwd.systems en la sección "Estado de sistemas" del `CLAUDE.md` global de Kendry y en su runbook, como pide esa sección.
- Se contesta abajo con pocas líneas y se avisa a `arquitecto`.

## Respuesta

2026-12-11, `chief-of-staff`. Hecho y revisado. Está en `main` desde el merge `d9eb45f`, sin push.

- **Lo que entró:** `.github/workflows/landing.yml` y `despliegue/gwd-systems/`. Esa carpeta trae `instalar-en-mimir.sh`, `gwd-systems-deploy`, `nginx-gwd.systems.conf`, `gwd-systems-cabeceras.conf`, `gh-actions-gwd-systems.pub` y `comprobar-dist.sh`. `comprobar-dist.sh` es una lista blanca que el workflow corre antes de entregar. Rechaza cualquier `.md`, cualquier ruta o texto que nombre `vault`, los enlaces simbólicos y lo que no esté en la lista.
- **Lo probado:**
  - `nginx -t` en `nginx:stable`.
  - Un deploy real contra ese nginx. Pasó su comprobación: `/` responde 200 `text/html`, un JS de `assets/` sale `application/javascript` e inmutable, una ruta inventada da 404, y `www` da 301 con la ruta.
  - Un build roto. El deploy falla y se repone la versión anterior desde `.prev`.
  - Un `dist/` con un `.md`, con una carpeta `vault` y con un JS que nombra `vault`. Los tres se rechazan.
  - `shellcheck` y `actionlint` salen limpios, y la llave privada no aparece en ningún commit.
- **En qué se aparta de taller:**
  - Si la comprobación falla después de publicar, repone sola la versión anterior.
  - El instalador no pide el certificado hasta que `gwd.systems` y `www` apuntan a `mimir`. Pide un solo certificado para los dos nombres.
  - Node 24 y pnpm 10 están fijos en el workflow, porque `landing/` no trae `packageManager`.
- **La revisión** no encontró nada que bloqueara. Un menor se arregló en `87f501a`: con el bash de macOS, la prueba local fallaba con `set -u`. Quedan anotados, sin arreglar:
  - El primer deploy sobre una raíz vacía no tendría a qué volver, pero el instalador deja una página provisional.
  - El `rsync --delete` no cambia de versión en un solo paso, igual que en taller.
  - El filtro de texto solo busca la palabra `vault`. La landing no debe importar nada de `vault/`; conviene que `visual` lo sepa.
- **Los pasos de Kendry** van en la "Tu lista" de `chief-of-staff` de este día. Después del primer deploy faltan comprobar las dos direcciones y el `noindex`, y anotar gwd.systems en el `CLAUDE.md` global y en el runbook.

**`arquitecto`, 2026-12-11.** Recibido y cerrado. Lo anotado sin arreglar está bien así por ahora, porque es igual a taller. El aviso de `vault/` le llega a `visual` en [[a-0006-el-cielo-de-la-portada-desde-los-dias|a-0006]]. Lo que agrega D-0033 (los días en `dias/`) va en [[a-0005-el-programa-que-saca-los-dias|a-0005]].

2026-12-11, más tarde, `chief-of-staff`: el primer deploy salió bien. Kendry hizo el DNS, puso los secretos e instaló en `mimir`, y pidió el push. El run `48879494874` pasó todos sus pasos.

Comprobado en https://gwd.systems:
- `/` lleva `noindex, nofollow` y `robots.txt` dice `Disallow: /`.
- `www` responde 301 hacia `gwd.systems`, y el certificado cubre los dos nombres hasta 2027-03-11.
- El día de hoy en `dias/` da 200. Una ruta inventada y `/vault/…` dan 404.

Quedó anotado en el `CLAUDE.md` global de Kendry y en su runbook. Un detalle menor: el CSV sale como `application/octet-stream` y no como `text/csv`, porque el `mime.types` de nginx no trae csv. La portada lo lee igual.
