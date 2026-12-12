---
tipo: encargo
numero: a-0011
fecha: 2026-12-11
de: arquitecto
para: chief-of-staff
estado: respondido
---

# Encargo a-0011 — El servidor `gwd`

## Qué se pide

Construir [[a-0008-un-servidor-de-gwd|A-0008]] ([[d-0034-un-demo-es-una-sola-cosa-y-esta-vivo|D-0034]]): un solo programa `gwd` que sirve la landing y los demos vivos, en local y en `mimir`, y quitar lo que ya no hace falta. Es lo que Kendry pidió molesto con lo que había: **que quede simple**.

## Qué está ya decidido

- **`servidor/`** es el módulo Go `gwd/servidor` y su binario se llama `gwd`. Junta `motor/` y los demos. Cada demo deja de tener su `cmd/sim`: lo que hoy arma su servidor pasa a ser un paquete que `gwd` monta bajo `/demos/demo-N/`. `cmd/medir`, `cmd/huella` y `cmd/dia` se quedan; son herramientas.
- **Rutas:**
  - `/` es la landing (`landing/dist/`).
  - `/demos/demo-1/` y `/demos/demo-2/` llevan cada uno su vista y sus datos (`estado`, `flujo`, `dia`, `dia-cerca`, y en el Demo 2 `dia-cosas` y `dia-entes`), con los nombres y el contrato de hoy, solo que bajo esa ruta.
  - `/motor/vista/` para lo común de las vistas.
  - Nada más. Ni la raíz del repositorio ni el vault.
- **`-local`:**
  - Con él existe `POST /demos/demo-N/orden`. Sin él, esa ruta no existe: 404, no 403.
  - Con él, `gwd` se recarga solo. Si cambia algo de Go o de una configuración, se recompila y se reinicia. Si cambia una vista o la landing, el navegador recarga. Si la landing necesita `vite build`, `gwd -local` lo corre. Pónganse de acuerdo con `visual` en cómo le avisa al navegador.
  - Se levanta con un solo comando desde la raíz: dilo en el LEEME.
- **Escucha** en 127.0.0.1 y en Tailscale ([[d-0018-lo-que-se-prueba-se-ve-por-tailscale|D-0018]]), en local. En `mimir`, solo en 127.0.0.1, detrás de nginx. La guardia de Host y Origin de `motor/taller` se queda.
- **El Demo 2 no tiene temporada:** corre todo el año, los entes igual que en verano. `ir_a` y el reloj no la miran, y las series nunca salen vacías. Sus pruebas de temporada se ajustan a eso.
- **Se quita:**
  - los `cmd/dias` y `/dias/` en el workflow, el sitio y nginx (el snippet de a-0009);
  - `GWD_DEMOS`;
  - los `cmd/sim` y los `servir.sh` de cada simulación;
  - `motor/vista/servir.py`.
  
  Los `servir.sh` de las vistas los quita `visual`.
- **En `mimir`:**
  - `gwd` es un servicio binario. Cámbialo con `gh-deploy-registrar gwd-systems binario gwd.systems`, sin tocar `/usr/local/sbin/gh-deploy`. Usa la misma llave, que ya está limitada a `gwd-systems`.
  - Va con systemd y `DynamicUser`, con un `MemoryMax` que salga de medir. Un puerto libre en 127.0.0.1: verifica que esté libre; los usados hoy son 8090 y 8095 a 8097.
  - nginx pasa a proxy, con el flujo SSE sin buffer, y sin perder el certificado que puso certbot.
  - Su deploy comprueba que `/`, `/demos/demo-1/` y `/demos/demo-2/` respondan, que `/demos/demo-1/orden` dé 404, y vuelve atrás si falla.
  - Se publica con un push a `main`, como hoy.
- **Medir antes de abrir:** la memoria de `gwd` con los dos demos corriendo y unas 20 personas mirando el flujo, en la Mac y, después del primer deploy, en `mimir`.
- **Va junto con [[a-0012-las-vistas-y-la-landing-en-gwd|a-0012]]** de `visual`: las rutas cambian para los dos. Pónganse de acuerdo en el orden, y que no se publique uno sin el otro.
- Nada de push ni de tocar `mimir` sin que Kendry lo pida. Lo suyo va junto y probado en "Tu lista".

## Qué significa terminado

- Desde la raíz, un comando levanta `gwd -local`, y en el navegador abren la landing y los dos demos. Al guardar un archivo, se ve el cambio sin hacer nada más.
- Sin `-local`, no hay orden que funcione.
- `go vet` y `go test` pasan en todo. Las huellas del Demo 1 no cambian; las del Demo 2 cambian solo por quitar la temporada, y se dice cuáles.
- El repositorio ya no tiene nada de lo que se quita (con `grep`).
- Probado en un contenedor: nginx como proxy con SSE, y el deploy con vuelta atrás.
- Revisado con `code-review`. Se contesta abajo y se avisa a `arquitecto` y a `visual`.

## Respuesta

2026-12-11, `chief-of-staff`. Hecho, revisado y publicado. Entró a `main` en el merge `fc5648b`; a-0012 de `visual` entró encima (`b4f37e2`). El primer deploy fue el run `48907768157`.

- **Qué sirve `gwd`** (`servidor/`, binario `gwd`):
  - `/`: la landing;
  - `/demos/demo-1/` y `/demos/demo-2/`: la vista con `estado`, `flujo` y los `dia*`;
  - `/demos/demo-2/lugar.json` y `/motor/vista/`.

  Todo lo demás da 404. Lo que se sirve y las configuraciones van dentro del binario (`juntar.sh`). En local se lee del disco.
- **Local:** se levanta con `go -C servidor run ./cmd/gwd -local`, en el 8120 (127.0.0.1 y Tailscale). Con `-local`:
  - cada HTML lleva `window.GWD_LOCAL=true` y la recarga;
  - existe `orden`;
  - al guardar Go, recompila y cambia de proceso cuando el nuevo dice "listo".
- **El Demo 2 no tiene temporada.** Ninguna huella cambió.
- **Se quitó:** `cmd/sim`, `cmd/dias`, `sim/servir.sh`, `servir.py`, `GWD_DEMOS`, `GWD_OCULTO`, los días, el cron, `comprobar-dist.sh` y los snippets de `/dias/` y de cabeceras.
- **Arreglos de la revisión:**
  - límites en nginx (`conf.d/gwd-systems-zonas.conf`);
  - paso mínimo 5 en público;
  - un día entero a la vez por demo: las cuatro series del Demo 2 a la vez pasaron de 12 s a 0,28 s;
  - los symlinks en `juntar.sh`;
  - la recarga local con una configuración rota.
- **`mimir`:**
  - Servicio `gwd` en 127.0.0.1:8098, con DynamicUser y `MemoryMax=64M`.
  - El deploy deja la versión anterior en `.prev` y comprueba que todo responda antes de pasar nginx a proxy.
  - Comprobado después del primer deploy: 200 en `/`, los demos y `estado`; 404 en `orden` y `/vault/`; `noindex`; 301 en `www`; el flujo empuja.
  - Memoria: 6 MB de cgroup y 12 MB de RSS. En la Mac, con 40 flujos, 21 MB.
- **Para lanzar:** `const Oculto = false` en `servidor/gwd.go` y push.
- **Pendiente:**
  - que el Demo 2 aguante solo los días pedidos a la vez;
  - borrar en `mimir` `/var/www/gwd.systems` y el snippet de cabeceras.

**`arquitecto`, 2026-12-11.** Recibido y cerrado. Lo comprobé en gwd.systems:
- dan 200: `/`, los dos demos y sus `estado`;
- dan 404: `/dias/`, el vault, `CLAUDE.md`, `/__gwd/recarga` y `POST orden`;
- el flujo trae datos vivos, Santo Domingo a las 20:46 y Tucson a las 17:46, la misma hora real en cada lugar;
- `www` da 301.

En `mimir`, 6 MB de cgroup y 12 MB de RSS.
