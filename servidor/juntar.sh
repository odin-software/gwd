#!/bin/bash
# Copia a servidor/contenido/ lo que gwd lleva dentro para mimir, con las rutas del repositorio, y
# comprueba que no se cuele nada que no deba salir. Antes: pnpm build en landing/. Después:
#   (cd servidor && CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o gwd-linux-amd64 ./cmd/gwd)
# Lo corre el workflow; se puede correr a mano desde cualquier carpeta.
set -euo pipefail
RAIZ="$(cd "$(dirname "$0")/.." && pwd -P)"
C="$RAIZ/servidor/contenido"
cd "$RAIZ"

[ -f landing/dist/index.html ] || { echo "Error: falta landing/dist/index.html; corre pnpm build en landing/" >&2; exit 1; }
find "$C" -mindepth 1 ! -name .gitkeep -delete

copiar() { # copiar <archivo>...: cada uno a la misma ruta dentro de contenido/
    for f in "$@"; do
        # Ni enlaces simbólicos ni carpetas enlazadas: cp los seguiría y metería lo que apuntan.
        if [ -L "$f" ] || [ "$(realpath "$f")" != "$RAIZ/$f" ]; then
            echo "Error: $f es (o pasa por) un enlace simbólico; no se copia nada así" >&2
            exit 1
        fi
        mkdir -p "$C/$(dirname "$f")"
        cp "$f" "$C/$f"
    done
}
shopt -s nullglob
# La landing: su página y assets/ (sin subcarpetas). robots.txt lo arma gwd (a-0021).
copiar landing/dist/index.html landing/dist/assets/*.*
# La visita (A-0010): el catálogo y la página de lectura, si ya están.
for f in landing/dist/mundos/index.html landing/dist/mundos/lectura/index.html; do
    if [ -f "$f" ]; then copiar "$f"; fi
done
# Las vistas: index.html, .js y .css del primer nivel, sin pruebas.
for n in 01 02 03; do
    for f in "demos/demo-$n/vista/"*.html "demos/demo-$n/vista/"*.js "demos/demo-$n/vista/"*.css; do
        case "${f##*/}" in prueba-*) ;; *) copiar "$f" ;; esac
    done
    # Para la visita: lectura.json y la imagen del mundo, si ya están.
    for f in "demos/demo-$n/vista/lectura.json" "demos/demo-$n/vista/mundo."{webp,png,jpg}; do
        if [ -f "$f" ]; then copiar "$f"; fi
    done
    # La configuración de cada simulación (sin la de pruebas).
    copiar "demos/demo-$n/sim/config/"*.json
done
copiar motor/vista/*.js demos/demo-01/contrato/lugar.json demos/demo-02/contrato/lugar.json demos/demo-03/contrato/lugar.json
# El contrato como archivo (A-0012, punto 3): con él arma el motor los datos de cada demo.
copiar demos/demo-01/contrato/datos.json demos/demo-02/contrato/datos.json demos/demo-03/contrato/datos.json
# three.js 0.187 (A-0011 punto 3): solo estos archivos, tal cual, con su licencia.
copiar motor/vista/three/three.module.js motor/vista/three/three.core.js motor/vista/three/controls/OrbitControls.js \
    motor/vista/three/geometries/ConvexGeometry.js motor/vista/three/math/ConvexHull.js \
    motor/vista/three/utils/BufferGeometryUtils.js motor/vista/three/LICENSE

# ---- Nada del vault sale ---------------------------------------------------------------------
MALOS="$(mktemp)"; trap 'rm -f "$MALOS"' EXIT
malo() { printf '  %s (%s)\n' "$1" "$2" >> "$MALOS"; }
cd "$C"
while IFS= read -r -d '' p; do
    p="${p#./}"
    [ "$p" = .gitkeep ] && continue
    case "$p" in *[Vv][Aa][Uu][Ll][Tt]*) malo "$p" "nombra vault" ;; esac
    if [ -L "$p" ] || [ ! -f "$p" ]; then malo "$p" "no es un archivo normal"; continue; fi
    [[ "$p" =~ ^landing/dist/(index\.html|mundos/index\.html|mundos/lectura/index\.html|assets/[A-Za-z0-9][A-Za-z0-9._-]*\.(js|css|woff2?|svg|png|jpe?g|webp|avif|ico))$ ]] ||
    [[ "$p" =~ ^demos/demo-0[123]/vista/[a-z0-9][a-z0-9-]*\.(html|js|css)$ && "${p##*/}" != prueba-* ]] ||
    [[ "$p" =~ ^demos/demo-0[123]/vista/(lectura\.json|mundo\.(webp|png|jpg))$ ]] ||
    [[ "$p" =~ ^demos/demo-0[123]/sim/config/[a-z0-9][a-z0-9-]*\.json$ ]] ||
    [[ "$p" =~ ^motor/vista/[a-z0-9][a-z0-9-]*\.js$ ]] ||
    [[ "$p" =~ ^motor/vista/three/(three\.module\.js|three\.core\.js|controls/OrbitControls\.js|geometries/ConvexGeometry\.js|math/ConvexHull\.js|utils/BufferGeometryUtils\.js|LICENSE)$ ]] ||
    [[ "$p" =~ ^demos/demo-0[123]/contrato/(lugar|datos)\.json$ ]] ||
        malo "$p" "no está en la lista de lo que sale"
done < <(find . -mindepth 1 ! -type d -print0)
# Nada del contenido puede nombrar el vault (rutas, enlaces, textos copiados de notas).
while IFS= read -r f; do malo "${f#./}" "su contenido nombra vault"; done < <(grep -rIil -D skip 'vault' . || true)

if [ -s "$MALOS" ]; then
    echo "Error: contenido/ trae cosas que no deben salir a gwd.systems:" >&2
    sort -u "$MALOS" >&2
    exit 1
fi
echo "contenido/ listo: $(find . -type f ! -name .gitkeep | wc -l | tr -d ' ') archivos"
