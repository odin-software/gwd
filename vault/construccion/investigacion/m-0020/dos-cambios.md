---
tipo: construccion
encargo: m-0020
fecha: 2026-12-09
trajo: agente hijo de chief-of-staff (Claude Opus), en su worktree
sesion: chief-of-staff
estado: terminado, falta revisión
---

# m-0020 — Dos cambios a notar y reaccionar

Responde el [[m-0020-dos-cambios-a-notar-y-reaccionar|encargo m-0020]], con [[demo-02-reglas-de-notar-y-reaccionar|las reglas de notar y reaccionar]] (regla 3) y el [[demo-02-contrato|contrato]] en versión 3. Sigue a [[demo-02-simulacion|La simulación del Demo 2]], puntos 1 y 5 de "Lo que tienen que decidir". Lo que se dice del código es cierto en la rama `worktree-agent-a4128645b4c4afbf2`, sobre `main` en `612f63d`, 2026-12-09.

## Qué cambió

1. **No andar frío ya no compara calores** (punto 1, "la segunda lectura"). En `motor/notar/notar.go`, el ente con frío va a la más caliente de las cosas a las que les da el sol, aunque esté más fría que su cuerpo; si no le da el sol a ninguna, se queda en `sin_sol_se_queda_en`. Antes solo contaban las cosas al sol más calientes que el cuerpo. Es la misma línea que se probó y se deshizo en m-0017.
2. **`manda` dice `resguardarse`** (punto 5). El punto ya existía en el código como tipo `resguardarse`, primero en la lista; lo que lo hacía salir como `no_andar_frio` era su `nombre` en `config/entes.json`. Se quitó ese `nombre`, y la palabra sale del tipo, igual que los otros cuatro puntos de Tucson. El código no cambió para esto: la palabra sigue siendo de la configuración (D-0022), y el mundo inventado de las pruebas sigue con las suyas (`tiene_frio`).
3. El comentario del paquete `motor/lugar` ya no nombra el archivo del Demo 2: dice "el archivo del lugar que trae el contrato de un demo".

El reinicio de las 3 sigue revisándose igual (el primer punto de la lista es `resguardarse` con `de_noche`). La prueba de que el reinicio no se nota mira además que, justo antes de las 3, `manda` diga la palabra de ese punto; con el contrato, `resguardarse`.

## Pruebas y huellas

- `go vet ./... && go test ./...` pasa en `motor/`, `demos/demo-01/sim` y `demos/demo-02/sim`.
- Pruebas nuevas: en `motor/notar`, que el ente con frío vaya a una cosa al sol más fría que él, a la más caliente de las que tienen sol, al resguardo si no hay sol, y que de noche mande `resguardarse`. En la medida, sobre los tres tramos (2026-27, 2150-51, 2400-01): el grande llega primero a la piedra buena al menos el 95 % de las mañanas, y el chico se la toma pidiéndosela al menos el 85 %. En el servidor, `resguardarse` es una palabra válida de `manda`.
- **Huella de la temporada 2026 del Demo 2**, igual en darwin/arm64 y darwin/amd64 (Rosetta): exacta `f8e6c39c2d5779b42f4ff7b6aab2ee7b0f29dff0748951e00e2c82ab315dcb54`, redondeada `399a5a8e3d1d1f2df44680a9d9539ae089a75c74e4f25e5420abe1904f5e73f2`. Antes: `46dfe2d0…7239` y `2999cbf9…0a59`. Las de las semanas de la prueba: abril `65946814…2000`, agosto `9c042420…b77b`, iguales en las dos máquinas. Solo cambia por el punto 1: la pizarra guarda el número del punto de `manda`, no su palabra.
- **Demo 1, sin cambios:** Santo Domingo `61a2176d…643a`, el mundo inventado `735480056e…717d`, Tucson `fe1228b0…475e`.

## Cómo salió

Dos tramos de 20 temporadas, abril a septiembre, una muestra por minuto, con `cmd/medir`. Las salidas, en `vault/recursos/simulacion-m-0020/` (`correr.sh` las rehace). "Antes" es el código de `main` de hoy, con el mismo clima (después de m-0019), así que la diferencia es solo el punto 1; las tablas de [[demo-02-simulacion|m-0017]] son de antes de m-0019 y no se comparan bien con estas.

### La piedra buena en la mañana, por mes (de la salida del sol a las 12)

2026 a 2045:

| Mes | Días | El chico la tuvo | No la tuvo | Llega primero el grande | El chico la toma pidiéndosela | El grande se la quita después | Solo el grande (mañana caliente) |
|---|---|---|---|---|---|---|---|
| abr | 600 | 584 | 16 | 600 | 584 | 583 | 16 |
| may | 620 | 619 | 1 | 620 | 619 | 619 | 1 |
| jun | 600 | 593 | 7 | 600 | 593 | 593 | 7 |
| jul | 620 | 574 | 46 | 619 | 574 | 574 | 45 |
| ago | 620 | 599 | 21 | 619 | 599 | 597 | 20 |
| sep | 600 | 583 | 17 | 599 | 579 | 580 | 16 |
| todo | 3660 | 3552 (97 %) | 108 | 3657 (100 %) | 3548 (97 %) | 3546 | 105 (2.9 %) |

2200 a 2219:

| Mes | Días | El chico la tuvo | No la tuvo | Llega primero el grande | El chico la toma pidiéndosela | El grande se la quita después | Solo el grande (mañana caliente) |
|---|---|---|---|---|---|---|---|
| abr | 600 | 572 | 28 | 600 | 572 | 570 | 28 |
| may | 620 | 619 | 1 | 620 | 619 | 618 | 1 |
| jun | 600 | 599 | 1 | 600 | 599 | 599 | 1 |
| jul | 620 | 570 | 50 | 620 | 570 | 568 | 50 |
| ago | 620 | 604 | 16 | 620 | 604 | 604 | 16 |
| sep | 600 | 587 | 13 | 600 | 587 | 587 | 13 |
| todo | 3660 | 3551 (97 %) | 109 | 3660 (100 %) | 3551 (97 %) | 3546 | 109 (3.0 %) |

Contra el código de antes, en los mismos tramos:

| | 2026-2045 antes | después | 2200-2219 antes | después |
|---|---|---|---|---|
| Llega primero el grande | 346 (9 %) | 3657 (100 %) | 370 (10 %) | 3660 (100 %) |
| El chico la toma pidiéndosela | 281 | 3548 | 301 | 3551 |
| El chico la toma libre | 3310 | 4 | 3289 | 0 |
| Solo el grande (mañana caliente) | 65 | 105 | 69 | 109 |
| Mañanas en que el grande la deja por calor | 3245 | 3253 | 3290 | 3299 |

### El espinoso por encima de 38 °C

No cambió: es la grieta la que pasa de 38. 2026-2045: 14 357 minutos en 55 días de 3660, 14 188 de ellos con la grieta ya por encima. 2200-2219: 12 622 minutos en 36 días, 12 500 con la grieta por encima. Lo más alto: 40.15 y 40.17 °C. El chuckwalla nunca pasa de 42 (lo más alto, 40.41 y 40.28). De noche, nadie fuera de la grieta.

### Lo demás

Mediodía, días calientes, cambios de sitio y cesiones se mueven poco: el chico se va primero del sol 1548 veces contra 1612 antes (2026-2045); los dos en la grieta en el cuarto de días más calientes, 910 de 915; unos 30 y 59 cambios de sitio al día; 4.1 cesiones al día.

## Lo que se ve al correrlo (para `master`, sin tocar)

- **La mañana fresca pasa en minutos, al amanecer.** El grande llega primero, pero el chico sale de la grieta ya en condición de pedir (el cuerpo trae el calor de la grieta, 26 a 28 °C en junio, y pide desde 26), y el grande no (pide desde 31). El chico se la pide enseguida: el grande la tiene una mediana de 5 minutos (del 10 al 90 %, de 1 a 231). La nota decía "el chico se calienta más rápido en otro sitio y puede pedir antes"; sale sin ese paso, porque ya puede pedir al salir.
- **Al salir, los dos se enfrían.** Con la lectura literal, el ente con frío deja la grieta (unos 27 °C) por una cosa al sol que al amanecer está a 22. En 2026-2045, la mitad de las salidas del grande y un tercio de las del chico van a una cosa más fría que su cuerpo, y el cuerpo baja una mediana de 4 °C (del 10 al 90 %, de 2.5 a 5.7) antes de empezar a subir. Ejemplo, 15 de junio de 2026: a las 5:30 salen los dos; el chuckwalla pasa de 28.2 a 21.7 °C en la sombra a las 6:30 y no vuelve a pasar de 28 hasta las 8:40, mientras la grieta sigue a 26.5. Es lo que dice la regla tal cual ("sin comparar calores"); la vista lo puede mostrar como un lagarto que sale al sol frío. Si se ve raro, es para hablar con Kendry; no lo resolví.
- **La mañana caliente sale un poco más**: 105 y 109 mañanas de 3660 (antes 65 y 69), casi todas en julio. Sigue lejos de lo que pedía la nota, que ya se quitó.

## Lecturas que tomé

- "Sin comparar calores" la leí solo para cuándo sale: entre las cosas al sol, sigue escogiendo la más caliente (regla 4, "el que más le sirve"). La otra lectura, que tampoco compare para escoger, no la probé.
- Una cosa "a la que le dé el sol" es `sol > 0`, como antes; un sol de 0.02 al amanecer cuenta.
- La palabra de `resguardarse` sale del tipo, sin `nombre` en la configuración, igual que `no_pasarse_de_calor`, `ceder` y `lo_demas`. Si se quiere escrita en el JSON, es poner `"nombre": "resguardarse"`; no cambia nada más.
