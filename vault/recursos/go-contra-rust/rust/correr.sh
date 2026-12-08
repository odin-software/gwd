#!/bin/sh
# Compila (release) y corre la versión de Rust. Uso: ./correr.sh [argumentos]
# Ejemplo: ./correr.sh -n 100000 -pasos 100 -hilos 12
set -e
cd "$(dirname "$0")"
cargo build --release --quiet
exec ./target/release/gwdcarga "$@"
