#!/bin/sh
# Levanta la simulación del Demo 1 en http://127.0.0.1:8124/ y, si hay Tailscale, también en la
# dirección de Tailscale de esta máquina, para mirarla desde la laptop o el celular (D-0018).
# Nunca en 0.0.0.0: el repositorio es privado.
#
# Uso: ./servir.sh [más opciones de sim, por ejemplo -ir-a 2026-08-15T14:00]
# El puerto se cambia con PUERTO=8125 ./servir.sh
PUERTO=${PUERTO:-8124}
cd "$(dirname "$0")" || exit 1

GO=$(command -v go || echo /usr/local/go/bin/go)
mkdir -p .bin
"$GO" build -o .bin/sim ./cmd/sim || exit 1

TS=$(command -v tailscale || echo /Applications/Tailscale.app/Contents/MacOS/Tailscale)
IP_TS=$("$TS" ip -4 2>/dev/null | head -n 1)
NOMBRE_TS=$("$TS" status --self --json 2>/dev/null | sed -n 's/.*"DNSName": *"\([^"]*\)\.".*/\1/p' | head -n 1)

DIRECCIONES="127.0.0.1:$PUERTO"
echo "En esta máquina:"
echo "  http://127.0.0.1:$PUERTO/estado"
echo "  http://127.0.0.1:$PUERTO/vista/"
if [ -n "$IP_TS" ]; then
  DIRECCIONES="$DIRECCIONES,$IP_TS:$PUERTO"
  echo "Por Tailscale:"
  echo "  http://${NOMBRE_TS:-$IP_TS}:$PUERTO/estado"
  echo "  http://${NOMBRE_TS:-$IP_TS}:$PUERTO/vista/"
  if [ -n "$NOMBRE_TS" ]; then
    echo "  (o por número: http://$IP_TS:$PUERTO/)"
  fi
else
  echo "Sin Tailscale: solo en 127.0.0.1"
fi

exec .bin/sim -escuchar "$DIRECCIONES" -nombre "$NOMBRE_TS" -carpeta .. -motor-vista ../../../motor/vista "$@"
