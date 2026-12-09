#!/bin/sh
# Levanta el lector del vault a mano, en http://127.0.0.1:8125/ y en la dirección de Tailscale
# de esta máquina (D-0018). Nunca en 0.0.0.0: el repositorio es privado.
#
# Si el LaunchAgent ya está corriendo, el puerto 8125 está ocupado: usa otro con
#   PUERTO=8126 ./servir.sh
# Sin Tailscale: ./servir.sh -solo-local
PUERTO=${PUERTO:-8125}
cd "$(dirname "$0")" || exit 1

GO=$(command -v go || echo /usr/local/go/bin/go)
mkdir -p .bin
"$GO" build -o .bin/lector . || exit 1

exec .bin/lector -vault "$(cd ../../vault && pwd)" -puerto "$PUERTO" "$@"
