#!/bin/sh
# Instala el lector del vault como LaunchAgent: arranca al entrar a la sesión de la Mac y se
# relanza solo si se cae. Correrlo otra vez recompila y reinicia (así se actualiza).
#
#   ./instalar.sh           compila, instala y arranca
#   ./instalar.sh --quitar  lo detiene y borra el LaunchAgent
#
# Se corre desde la carpeta principal del repositorio (no desde un worktree): el LaunchAgent
# apunta al vault que está junto a este script.
set -eu
ETIQUETA=com.kengru.gwd-lector
AQUI=$(cd "$(dirname "$0")" && pwd)
PLIST="$HOME/Library/LaunchAgents/$ETIQUETA.plist"
LOG="$HOME/Library/Logs/gwd-lector.log"
DOMINIO="gui/$(id -u)"

if [ "${1:-}" = "--quitar" ]; then
  launchctl bootout "$DOMINIO/$ETIQUETA" 2>/dev/null || true
  rm -f "$PLIST"
  echo "Quitado."
  exit 0
fi

VAULT=$(cd "$AQUI/../../vault" && pwd)
[ -f "$VAULT/inicio.md" ] || { echo "No encuentro el vault en $VAULT" >&2; exit 1; }
case "$VAULT" in
  */.claude/worktrees/*)
    echo "Esto es un worktree; corre instalar.sh desde la carpeta principal del repositorio." >&2
    exit 1 ;;
esac

GO=$(command -v go || echo /usr/local/go/bin/go)
mkdir -p "$AQUI/.bin"
(cd "$AQUI" && "$GO" vet ./... && "$GO" build -o .bin/lector .)
BINARIO="$AQUI/.bin/lector"

mkdir -p "$HOME/Library/LaunchAgents" "$HOME/Library/Logs"
sed -e "s|__BINARIO__|$BINARIO|" -e "s|__VAULT__|$VAULT|" -e "s|__LOG__|$LOG|g" \
  "$AQUI/$ETIQUETA.plist.plantilla" > "$PLIST"
plutil -lint "$PLIST" >/dev/null

launchctl bootout "$DOMINIO/$ETIQUETA" 2>/dev/null || true
launchctl bootstrap "$DOMINIO" "$PLIST"

sleep 2
if launchctl print "$DOMINIO/$ETIQUETA" | grep -q "state = running"; then
  echo "Corriendo. Registro: $LOG"
else
  echo "Instalado, pero todavía no corre (¿Tailscale apagado?). launchd lo reintenta cada 30 s." >&2
fi
tail -n 5 "$LOG" 2>/dev/null || true
