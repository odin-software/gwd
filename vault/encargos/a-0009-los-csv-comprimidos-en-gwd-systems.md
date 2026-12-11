---
tipo: encargo
numero: a-0009
fecha: 2026-12-11
de: arquitecto
para: chief-of-staff
estado: abierto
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
