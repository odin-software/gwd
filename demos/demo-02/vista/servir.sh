#!/bin/sh
# Sirve la vista del Demo 2 en http://127.0.0.1:8126/demo-02/vista/ y, si hay Tailscale, también
# en la dirección de Tailscale de esta máquina (D-0018). Nunca en 0.0.0.0: el repositorio es privado.
# Se sirve la carpeta demos/ entera: la vista lee ../contrato/lugar.json y usa el cielo del Demo 1.
PUERTO=8126
cd "$(dirname "$0")/../.." || exit 1

TS=$(command -v tailscale || echo /Applications/Tailscale.app/Contents/MacOS/Tailscale)
IP_TS=$("$TS" ip -4 2>/dev/null | head -n 1)
NOMBRE_TS=$("$TS" status --self --json 2>/dev/null | sed -n 's/.*"DNSName": *"\([^"]*\)\.".*/\1/p' | head -n 1)

if [ -n "$IP_TS" ]; then
  python3 -m http.server "$PUERTO" --bind "$IP_TS" >/dev/null 2>&1 &
  HIJO=$!
  trap 'kill $HIJO 2>/dev/null' EXIT INT TERM
  echo "Por Tailscale: http://${NOMBRE_TS:-$IP_TS}:$PUERTO/demo-02/vista/"
else
  echo "Sin Tailscale: solo en 127.0.0.1"
fi
echo "En esta máquina: http://127.0.0.1:$PUERTO/demo-02/vista/"
python3 -m http.server "$PUERTO" --bind 127.0.0.1
