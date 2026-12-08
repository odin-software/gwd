#!/bin/sh
# Mide cuánto tarda en compilar cada versión (pregunta 4), en una copia aparte
# para no tocar el repositorio ni el caché de Go de otras sesiones.
#   - de cero: Go con un caché vacío (compila también la biblioteca estándar);
#     Rust con un target vacío (compila rayon y sus dependencias; std ya viene compilada).
#   - cambio pequeño: se cambia el valor de una constante del giro y se recompila.
# Uso: ./compilar.sh [repeticiones]   (por defecto 5). Deja resultados/compilar.txt.
set -e
cd "$(dirname "$0")"
REP=${1:-5}
AQUI=$(pwd)
mkdir -p resultados
: > resultados/compilar.txt
T=$(mktemp -d)
seg() { python3 -c 'import time; print(f"{time.time():.3f}")'; }
medir() { # medir <etiqueta> <comando...>
	et=$1; shift
	a=$(seg); "$@" > /dev/null 2>&1; b=$(seg)
	echo "$et $(python3 -c "print(f'{$b-$a:.2f}')")" >> "$AQUI/resultados/compilar.txt"
}
for r in $(seq "$REP"); do
	rm -rf "$T/go" "$T/rust" "$T/gocache" "$T/target"
	cp -R go "$T/go"; cp -R rust "$T/rust"; rm -rf "$T/rust/target"
	cd "$T/go"
	export GOCACHE="$T/gocache"
	medir go_cero go build -o gwdcarga .
	sed -i '' 's/giroMax    float32 = 2 /giroMax    float32 = 3 /' main.go
	medir go_cambio go build -o gwdcarga .
	unset GOCACHE
	cd "$T/rust"
	export CARGO_TARGET_DIR="$T/target"
	medir rust_release_cero cargo build --release --offline
	sed -i '' 's/const GIRO_MAX: f32 = 2.0;/const GIRO_MAX: f32 = 3.0;/' src/main.rs
	medir rust_release_cambio cargo build --release --offline
	medir rust_debug_cero cargo build --offline
	sed -i '' 's/const GIRO_MAX: f32 = 3.0;/const GIRO_MAX: f32 = 2.0;/' src/main.rs
	medir rust_debug_cambio cargo build --offline
	medir rust_check_cero cargo check --offline
	sed -i '' 's/const GIRO_MAX: f32 = 2.0;/const GIRO_MAX: f32 = 3.0;/' src/main.rs
	medir rust_check_cambio cargo check --offline
	unset CARGO_TARGET_DIR
	cd "$AQUI"
done
rm -rf "$T"
