#!/bin/sh
# Compila y corre la versión de Go. Uso: ./correr.sh [argumentos de gwdcarga]
# Ejemplo: ./correr.sh -n 100000 -pasos 100 -hilos 12
# Para la variante que deja fusionar FMA: TAGS=fma ./correr.sh ...
set -e
cd "$(dirname "$0")"
go build -trimpath -tags "${TAGS:-}" -o gwdcarga .
exec ./gwdcarga "$@"
