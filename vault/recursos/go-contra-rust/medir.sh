#!/bin/sh
# Corre las mediciones de velocidad y memoria del encargo m-0006 y deja las
# líneas crudas en resultados/. Go y Rust se alternan en cada repetición para
# que el ruido de la máquina les caiga parejo.
#
# Uso: ./medir.sh [repeticiones]   (por defecto 5)
# Para correr una sola parte: SOLO=vel|red|fases|tope|mem ./medir.sh 5
set -e
cd "$(dirname "$0")"
REP=${1:-5}
mkdir -p resultados
(cd go && go build -trimpath -o gwdcarga .)
(cd go && go build -trimpath -tags fma -o gwdcarga-fma .)
(cd rust && cargo build --release --quiet)
GO=go/gwdcarga
GOFMA=go/gwdcarga-fma
RS=rust/target/release/gwdcarga
HILOS_TODOS=$(sysctl -n hw.ncpu 2>/dev/null || nproc)

# Pasos por tamaño, para que cada corrida dure unos segundos.
pasos_de() {
	case $1 in
	1000) echo 3000 ;; 10000) echo 600 ;; 25000|50000) echo 200 ;; 100000) echo 100 ;;
	200000) echo 60 ;; 400000) echo 30 ;; *) echo 20 ;;
	esac
}

# 1. Velocidad: tamaños de la pregunta 2 y el barrido para la pregunta 1.
parte() { [ -z "$SOLO" ] || [ "$SOLO" = "$1" ]; }

if parte vel; then
: > resultados/velocidad.txt
for r in $(seq "$REP"); do
	for n in 1000 10000 25000 50000 100000 200000 400000 800000 1600000; do
		p=$(pasos_de $n)
		for h in 1 "$HILOS_TODOS"; do
			$GO -n $n -pasos $p -hilos $h >> resultados/velocidad.txt
			$RS -n $n -pasos $p -hilos $h >> resultados/velocidad.txt
		done
	done
done
fi

# 2. Pregunta 5: red a mano y FMA, en un núcleo.
if parte red; then
: > resultados/red.txt
for r in $(seq "$REP"); do
	for n in 10000 100000; do
		p=$(pasos_de $n)
		$GO -n $n -pasos $p >> resultados/red.txt
		$GO -n $n -pasos $p -red mano >> resultados/red.txt
		$GOFMA -n $n -pasos $p >> resultados/red.txt
		$GOFMA -n $n -pasos $p -red mano >> resultados/red.txt
		$RS -n $n -pasos $p >> resultados/red.txt
	done
done
fi

# 2b. Pregunta 5: cuánto se lleva cada fase, en un núcleo, en las dos.
if parte fases; then
: > resultados/fases.txt
for r in $(seq "$REP"); do
	for n in 10000 100000; do
		p=$(pasos_de $n)
		$GO -n $n -pasos $p -fases >> resultados/fases.txt
		$GO -n $n -pasos $p -fases -red mano >> resultados/fases.txt
		$RS -n $n -pasos $p -fases 1 >> resultados/fases.txt
	done
done
fi

# 2c. Pregunta 1: se comprueban los topes estimados del barrido, corriendo
# justo en esos tamaños (un núcleo y todos).
if parte tope; then
: > resultados/tope.txt
for r in $(seq "$REP"); do
	for n in 40000 70000 80000 140000; do
		$GO -n $n -pasos 100 -hilos 1 >> resultados/tope.txt
		$RS -n $n -pasos 100 -hilos 1 >> resultados/tope.txt
	done
	for n in 260000 400000 500000 800000; do
		$GO -n $n -pasos 60 -hilos "$HILOS_TODOS" >> resultados/tope.txt
		$RS -n $n -pasos 60 -hilos "$HILOS_TODOS" >> resultados/tope.txt
	done
done
fi

# 3. Memoria: pico de memoria residente (macOS: /usr/bin/time -l).
if parte mem; then
: > resultados/memoria.txt
for n in 1000 10000 100000 1000000; do
	for h in 1 "$HILOS_TODOS"; do
		for b in "$GO" "$RS"; do
			rss=$(/usr/bin/time -l $b -n $n -pasos 20 -hilos $h 2>&1 >/dev/null | awk '/maximum resident set size/ {print $1}')
			echo "bin=$b n=$n hilos=$h rss_bytes=$rss" >> resultados/memoria.txt
		done
	done
done
fi
