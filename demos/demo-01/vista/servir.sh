#!/bin/sh
# Sirve la vista del Demo 1 en http://127.0.0.1:8123/vista/
# Se sirve la carpeta demos/demo-01 entera porque la vista lee el día de ejemplo de ../contrato/.
cd "$(dirname "$0")/.." && exec python3 -m http.server 8123 --bind 127.0.0.1
