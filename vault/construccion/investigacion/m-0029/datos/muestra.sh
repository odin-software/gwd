#!/bin/bash
# uso: muestra.sh archivo lat lon lat_top lon_left nombre
f=$1; lat=$2; lon=$3; top=$4; left=$5; n=$6
x=$(python3 -c "print(int(($lon-($left))*120))"); y=$(python3 -c "print(int(($top-($lat))*120))")
# centro y vecindario 5x5 (~1 km por pixel)
c=$(magick "$f" -format "%[pixel:p{$x,$y}]" info:)
v=$(magick "$f" -crop 5x5+$((x-2))+$((y-2)) +repage -format %c histogram:info:- | awk '{print $1,$NF}' | tr '\n' ' ')
echo "$n | $c | $v"
