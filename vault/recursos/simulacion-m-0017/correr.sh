#!/usr/bin/env bash
# La simulación del Demo 2 (m-0017): corre cmd/medir en dos tramos de 20 temporadas (abril a
# septiembre) y deja las salidas en esta carpeta. Uso, desde cualquier lado: bash correr.sh
set -euo pipefail
AQUI=$(cd "$(dirname "$0")" && pwd)
SIM=$(cd "$AQUI/../../../demos/demo-02/sim" && pwd)
cd "$SIM"
go run ./cmd/medir -desde 2026 -hasta 2045 > "$AQUI/tucson-2026-2045.md"
go run ./cmd/medir -desde 2200 -hasta 2219 > "$AQUI/tucson-2200-2219.md"
