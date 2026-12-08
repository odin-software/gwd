#!/bin/sh
# Corre las dos versiones con poco: un núcleo y un giga de memoria, como el
# servidor de hoy. Ojo: en la Mac los contenedores son linux/arm64, no el x86
# del servidor. Deja resultados/docker-go.txt y resultados/docker-rust.txt.
# Uso: ./docker.sh [repeticiones]   (por defecto 3)
set -e
cd "$(dirname "$0")"
REP=${1:-3}
mkdir -p resultados
LIM="--rm --cpus=1 --memory=1g --memory-swap=1g"

# Dentro del contenedor: compila (midiendo cuánto tarda), corre los tamaños y
# prueba qué tamaño cabe en un giga (un 137 es que lo mató la falta de memoria).
CORRIDAS='
for r in $(seq '"$REP"'); do
  for np in "1000 3000" "10000 600" "25000 200" "50000 200" "100000 100" "200000 40"; do
    set -- $np; $BIN -n $1 -pasos $2 -hilos 1
  done
done
for n in 500000 1000000 1500000; do
  $BIN -n $n -pasos 5 -hilos 1 > /dev/null 2>&1 && echo "cabe n=$n" || echo "no cabe n=$n (salida $?)"
done
echo "pico_memoria_cgroup=$(cat /sys/fs/cgroup/memory.peak 2>/dev/null)"
'

docker run $LIM -v "$(pwd)/go:/src:ro" golang:1.24.2 sh -c '
cp -R /src /w && cd /w && a=$(date +%s.%N) && go build -trimpath -o gwdcarga . && b=$(date +%s.%N)
echo "compilar_cero_seg=$(awk "BEGIN{print $b - $a}")"
BIN=./gwdcarga
'"$CORRIDAS" | tee resultados/docker-go.txt

docker run $LIM -v "$(pwd)/rust:/src:ro" rust:1.91.1-slim sh -c '
mkdir /w && cp -R /src/src /src/Cargo.toml /src/Cargo.lock /w/ && cd /w && cargo fetch -q && a=$(date +%s.%N) && cargo build --release -q && b=$(date +%s.%N)
echo "compilar_cero_seg=$(awk "BEGIN{print $b - $a}")"
BIN=./target/release/gwdcarga
'"$CORRIDAS" | tee resultados/docker-rust.txt
