#!/bin/sh
# Sirve la vista del Demo 1 en http://127.0.0.1:8123/vista/ y, si hay Tailscale, también en
# la dirección de Tailscale de esta máquina, para mirarla desde la laptop o el celular (D-0018).
# Nunca en 0.0.0.0: el repositorio es privado.
# Se sirve la carpeta demos/demo-01 entera porque la vista lee el día de ejemplo de ../contrato/.
PUERTO=8123
cd "$(dirname "$0")/.." || exit 1

TS=$(command -v tailscale || echo /Applications/Tailscale.app/Contents/MacOS/Tailscale)
IP_TS=$("$TS" ip -4 2>/dev/null | head -n 1)
NOMBRE_TS=$("$TS" status --self --json 2>/dev/null | sed -n 's/.*"DNSName": *"\([^"]*\)\.".*/\1/p' | head -n 1)

if [ -n "$IP_TS" ]; then
  python3 -m http.server "$PUERTO" --bind "$IP_TS" >/dev/null 2>&1 &
  HIJO=$!
  trap 'kill $HIJO 2>/dev/null' EXIT INT TERM
  echo "Por Tailscale: http://${NOMBRE_TS:-$IP_TS}:$PUERTO/vista/"
else
  echo "Sin Tailscale: solo en 127.0.0.1"
fi
echo "En esta máquina: http://127.0.0.1:$PUERTO/vista/"
python3 -m http.server "$PUERTO" --bind 127.0.0.1
