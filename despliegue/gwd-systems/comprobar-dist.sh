#!/bin/bash
# Comprueba que un build de la landing (dist/) solo trae lo que debe salir a gwd.systems.
# Lo corre el workflow antes de entregar; se puede probar a mano:
#   bash despliegue/gwd-systems/comprobar-dist.sh landing/dist
# Sale: index.html, robots.txt (si se oculta), assets/ con lo que Vite deja a proposito
# (js, css, fuentes, imagenes) y dias/AAAA-MM-DD.csv, los dias de Santo Domingo (A-0005).
# Nada del vault: ningun .md y nada que nombre "vault".
set -euo pipefail

DIST="${1:?uso: comprobar-dist.sh <directorio-dist>}"
[ -d "$DIST" ] || { echo "Error: $DIST no es un directorio" >&2; exit 1; }
[ -f "$DIST/index.html" ] || { echo "Error: falta index.html en $DIST" >&2; exit 1; }
[ -d "$DIST/assets" ] || { echo "Error: falta assets/ en $DIST" >&2; exit 1; }

MALOS="$(mktemp)"; trap 'rm -f "$MALOS"' EXIT
malo() { printf '  %s (%s)\n' "$1" "$2" >> "$MALOS"; }

cd "$DIST"
while IFS= read -r -d '' p; do
    p="${p#./}"
    case "$p" in *[Vv][Aa][Uu][Ll][Tt]*) malo "$p" "nombra vault" ;; esac
    case "$p" in *.md|*.MD|*.markdown) malo "$p" "es markdown" ;; esac
    if [ -L "$p" ]; then malo "$p" "es un enlace simbolico"; continue; fi
    if [ -d "$p" ]; then
        [ "$p" = assets ] || [ "$p" = dias ] || malo "$p" "carpeta no esperada"
        continue
    fi
    # Ni tuberias ni dispositivos: aparte de no servir, colgarian el grep de abajo.
    if [ ! -f "$p" ]; then malo "$p" "no es un archivo normal"; continue; fi
    case "$p" in
        index.html|robots.txt) ;;
        assets/*/*) malo "$p" "subcarpeta en assets/" ;;
        dias/*)
            # Solo dias/AAAA-MM-DD.csv, sin subcarpetas.
            [[ "$p" =~ ^dias/[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])\.csv$ ]] ||
                malo "$p" "en dias/ solo va AAAA-MM-DD.csv" ;;
        assets/*.js|assets/*.css|assets/*.woff2|assets/*.woff|assets/*.svg|assets/*.png|assets/*.jpg|assets/*.jpeg|assets/*.webp|assets/*.avif|assets/*.ico) ;;
        *) malo "$p" "no esta en la lista de lo que sale" ;;
    esac
done < <(find . -mindepth 1 -print0)

# Nada del contenido puede nombrar el vault (rutas, enlaces, textos copiados de notas).
while IFS= read -r f; do
    malo "${f#./}" "su contenido nombra vault"
done < <(grep -rIil -D skip 'vault' . || true)

if [ -s "$MALOS" ]; then
    echo "Error: dist/ trae cosas que no deben salir a gwd.systems:" >&2
    sort -u "$MALOS" >&2
    exit 1
fi
echo "dist/ limpio: $(find . -type f | wc -l | tr -d ' ') archivos"
