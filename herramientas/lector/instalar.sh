#!/bin/sh
# Instala el lector del vault como LaunchAgent: arranca al entrar a la sesión de la Mac (no al
# encenderla) y se relanza solo si se cae. Correrlo otra vez recompila y reinicia (así se
# actualiza).
#
#   ./instalar.sh           compila, instala y arranca
#   ./instalar.sh --quitar  lo detiene y borra el LaunchAgent
#   ./instalar.sh --plist BINARIO VAULT LOG
#                           solo escribe el plist en la salida (lo usan las pruebas)
#
# Se corre desde la carpeta principal del repositorio (no desde un worktree): el LaunchAgent
# apunta al vault que está junto a este script.
set -eu
ETIQUETA=com.kengru.gwd-lector
AQUI=$(cd "$(dirname "$0")" && pwd)
PLIST="$HOME/Library/LaunchAgents/$ETIQUETA.plist"
LOG="$HOME/Library/Logs/gwd-lector.log"
DOMINIO="gui/$(id -u)"

# Cada ruta va dentro del XML del plist (se escapan & < >) y del reemplazo de sed (se escapan
# \ | &), así que sirve cualquier nombre de carpeta.
para_plist() {
  printf '%s' "$1" | sed -e 's/&/\&amp;/g' -e 's/</\&lt;/g' -e 's/>/\&gt;/g' -e 's/[\\|&]/\\&/g'
}

# armar_plist BINARIO VAULT LOG: escribe el plist en la salida.
armar_plist() {
  sed -e "s|__BINARIO__|$(para_plist "$1")|" -e "s|__VAULT__|$(para_plist "$2")|" \
    -e "s|__LOG__|$(para_plist "$3")|g" "$AQUI/$ETIQUETA.plist.plantilla"
}

case "${1:-}" in
  --quitar)
    launchctl bootout "$DOMINIO/$ETIQUETA" 2>/dev/null || true
    rm -f "$PLIST"
    echo "Quitado."
    exit 0 ;;
  --plist)
    armar_plist "$2" "$3" "$4"
    exit 0 ;;
esac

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
armar_plist "$BINARIO" "$VAULT" "$LOG" > "$PLIST"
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
