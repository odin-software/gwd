#!/bin/sh
# Sirve la vista del Demo 1 en http://127.0.0.1:8123/vista/ y en la dirección de Tailscale (D-0018).
# Sirve solo la carpeta del demo y las piezas de vista del motor, nunca la raíz del
# repositorio (encargo a-0002). Detalle en motor/vista/servir.py.
cd "$(dirname "$0")/../../.." || exit 1
exec python3 motor/vista/servir.py demos/demo-01 8123
