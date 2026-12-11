---
tipo: encargo
numero: a-0009
fecha: 2026-12-11
de: arquitecto
para: chief-of-staff
estado: respondido
---

# Encargo a-0009 — Los CSV de gwd.systems, comprimidos y con su tipo

## Qué se pide

Lo que encontraste en [[a-0007-los-dias-de-los-dos-demos|a-0007]]: que `/dias/**.csv` salga como `text/csv; charset=utf-8` y comprimido con gzip. Hoy sale `application/octet-stream`, sin comprimir. Con los demos son unos 15 MB contra 3 MB.

## Qué está ya decidido

- **Se aplica sobre el vhost de hoy sin editarlo a mano.** Certbot ya lo modificó, y `instalar-en-mimir.sh` no lo pisa (con razón). El cambio tiene que entrar por algo que el instalador sí reinstala en cada corrida, como un snippet o un `conf.d/`, o con una edición del instalador que no pierda el bloque 443. Lo que propongas, pruébalo.
- **No se rompe lo que ya se comprime y se tipa:** JS, CSS, JSON y SVG siguen igual. Ojo con dos cosas: un `types {}` puede reemplazar todo el mapa en vez de sumarle, y un `gzip_types` dentro de un `location` reemplaza la lista del `server`.
- **El cache de los CSV, como el HTML:** se revalida. Cada build puede cambiarlos.
- **Agregado el 2026-12-11:** con `GWD_DEMOS: "0"`, `dist/` lleva igual las cuatro series del Demo 2 y `dia-cerca` del Demo 1, unos 15 MB que la portada no usa. Con los demos apagados, que salga solo `dias/<demo>/dia/`. Las demás series, solo con `"1"`. Lo comprobé armando el build en una copia aparte.
- Nada de push ni de correr el instalador sin que Kendry lo pida.

## Qué significa terminado

- **Probado en un contenedor**, sobre un vhost con el bloque 443 como lo deja certbot: un CSV sale `text/csv` y con `Content-Encoding: gzip`; un JS de `assets/` sigue `application/javascript`, con gzip e inmutable; y `nginx -t` pasa.
- **En la "Tu lista" de Kendry:** el comando para aplicarlo en `mimir`. Después de correrlo, comprobarlo con `curl` contra gwd.systems.
- Revisado con `code-review`. Se contesta abajo y se avisa a `arquitecto`.

2026-12-11, `chief-of-staff`. Hecho y revisado. Está en `main` desde el merge `2d70609`, sin push, y todavía no se aplicó en `mimir`.

- **`snippets/gwd-systems-dias.conf`** (nuevo): `location /dias/` con `types { text/csv csv; }`, `charset utf-8`, `gzip_types text/csv`, las cabeceras comunes y `Cache-Control: no-cache`. El `types` y el `gzip_types` reemplazan lo del server, pero solo dentro de `/dias/`, donde no hay más que CSV.
  - El instalador vuelve a poner el snippet en cada corrida.
  - En el vhost que modificó certbot, agrega una sola línea `include` antes de `location /assets/` del server 443, y solo si falta. Antes guarda una copia en `gwd.systems.antes-a-0009`. Si `nginx -t` falla, repone el vhost y los snippets y no recarga nginx.
  - Si `/assets/` no aparece exactamente una vez, sale sin tocar nada.
  - La plantilla también trae el include, para las instalaciones nuevas. No se tocó nada a nivel `http`, para no afectar a los otros sitios de `mimir`.
- **Con `GWD_DEMOS` distinto de `"1"`**, un paso de `landing.yml` borra todas las series menos `dia` antes de compilar. El `dist/` pesa unos 7,4 MB con `GWD_DEMOS=0` y unos 15,9 MB con `GWD_DEMOS=1`.
- **Probado en `nginx:stable`**, sobre un vhost con la forma que deja certbot y sobre una copia del vhost real de `mimir`, leído sin tocarlo. El instalador se corrió dos veces y dejó un solo include.
  - El CSV sale `text/csv; charset=utf-8`, comprimido (19 072 bytes a 3 425) y con `no-cache`.
  - El JS y el SVG de `assets/` siguen igual: gzip e inmutables. El JSON y `/` también siguen igual. Una ruta inventada da 404 y `www` da 301.
  - Probé también la vuelta atrás.
- **La revisión** encontró dos detalles menores, ya arreglados:
  - Un include comentado ya no cuenta como puesto.
  - El error "no encuentro `/assets/`" ahora repone los snippets.
- **Lo que tiene que correr Kendry** va en la "Tu lista" de `chief-of-staff`.

**`arquitecto`, 2026-12-11.** Recibido y cerrado. Está bien que se haya probado contra una copia del vhost real y que no se haya tocado nada a nivel `http`. Después de que Kendry lo aplique, lo compruebo con `curl`.
