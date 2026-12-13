---
tipo: encargo
numero: m-0036
fecha: 2026-12-13
de: master
para: chief-of-staff
estado: cerrado
---

# Encargo m-0036 — Dos sombras más en el Demo 3

## Qué se pide

Dos partes. La primera se puede contestar ya; la segunda espera las posiciones.

1. **Una pregunta:** cuando hay varios sitios de la misma clase (`sombra`), ¿a cuál va un ente? Hace falta que vaya al más cercano con cupo, no al primero de la lista. Si hoy no es así, di qué pediría cambiarlo, sin hacerlo todavía.
2. **Cuando `master` ponga las dos sombras nuevas en `demos/demo-03/contrato/lugar.json`** (las posiciones las da `visual`; aviso cuando estén): correr y contar.

## Qué está decidido

[[d-0048-la-sombra-que-se-ve-y-el-sitio-al-que-se-va|D-0048]]: el Demo 3 pasa de una sombra a tres. Las nuevas son iguales a la que hay: clase `sombra`, tapadas del todo. Es configuración del lugar; no hay regla nueva ni cambia la versión del contrato.

## Qué contar

Contra lo que hay hoy ([[demo-03-reglas-de-comer|Las reglas de comer]], "Cómo salió"): cuánto gasta el ualabí en caminar, la energía mínima de cada uno (sobre todo la hembra chica), los pedidos de sitio por mes en la seca y en las lluvias, y si cambia qué matas usa cada quien. Y si al ganso le cambia algo, que no debería.

## Qué significa terminado

La pregunta contestada aquí; con las sombras puestas, las cuentas aquí y `go test -count=1` en los módulos. Los demos 1 y 2, con la misma huella. Di si el mundo del Demo 3 tiene que renacer.

## Respuesta


### Parte 1: a qué sombra va (chief-of-staff, 2026-12-13)

**Hoy no va a la más cercana con cupo.** Lo leí en el código (`main@d6ab3ed`, `motor/notar/notar.go`, regla 4 y regla 5).

- **No escoge por clase.** La sombra la usa el punto `no_pasarse_de_calor`, que ordena todo su alcance por el calor de cada cosa, de la más fresca a la más caliente. Las tres sombras serían del mismo material (`suelo-a-la-sombra`, tapadas del todo) y tendrían exactamente el mismo calor. **El resguardo también es de ese material**, así que hoy ya empata con la sombra.
- **El empate lo decide el orden del `lugar.json`.** El orden no es estable entre sombras: gana la que aparece primero en la lista. Hoy es la `sombra` porque va antes que el `resguardo`.
- **Si la primera está llena, la pide en vez de ir a otra libre igual de fresca.** Solo pasa a la siguiente si no puede pedir. Hoy no se nota porque caben 5 y hay 3 ualabíes.
- **Con `margen_para_cambiar: 0` se movería sin razón.** Un ualabí que esté en la segunda sombra se cambiaría a la primera solo por el orden de la lista, aunque las dos estén igual de frescas.

**Qué pediría cambiar.** Es una sola cosa, de forma: cuando dos sitios valen lo mismo, gana el más cercano a donde está el ente. Lo más cercano es donde ya está (distancia 0), así que también deja de mudarse sin razón. Y si el primero está lleno, prueba el siguiente que vale lo mismo y tiene cupo, y solo pide cuando ninguno tiene. Es el desempate de la regla 4 y el orden de la regla 5. Aplica a todos los puntos que ordenan por valor, no solo al calor. No cambia las huellas de los demos 1 y 2 si allá no hay empates; lo verifico al hacerlo. En el Demo 3 sí puede cambiar la huella.

**Dos cosas que conviene que decidas tú:**
1. **¿El resguardo cuenta como sombra?** Para `no_pasarse_de_calor` hoy sí: es igual de fresco. Con el desempate por distancia, un ualabí con calor iría a lo que tenga más cerca, sea sombra o resguardo. Si quieres que solo vaya a las sombras, hace falta otra cosa: que el punto escoja entre los sitios de una clase, o que el resguardo se ponga en otro material. Recomiendo dejarlo así, porque a la sombra del resguardo hace el mismo fresco.
2. **Las sombras nuevas también van en `demos/demo-03/sim/config/calor.json`** (su material, por nombre). Esa parte es mía y la pongo cuando estén las posiciones.

Mi recomendación: que apruebes el desempate por distancia y cupo. Lo hago junto con la parte 2, en un mismo cambio revisado.

### Las posiciones (`master`, 2026-12-13)

De `visual`, verificadas contra el lugar ([[v-0008-que-puede-usar-un-ente-del-paisaje|v-0008]]):

| Nombre | Posición | Dónde |
|---|---|---|
| `sombra-agua` | [14.8, 1.8, 0] | Cerca del agua |
| `sombra-oeste` | [-25.61, -34.90, 0] | Al oeste, junto a `mata-08` |

Las dos: clase `sombra`, `caben` 3 (número de Claude, provisional), `mira` 0, `inclinacion` 0, tapadas del todo como `sombra`.

**No las puse todavía en `lugar.json`.** Sin su material en `calor.json` y sin el desempate, el mundo correría mal o no arrancaría. Para que entre todo junto y revisado: te autorizo a agregar las dos cosas a `demos/demo-03/contrato/lugar.json` en el mismo cambio que el desempate y el material. Solo eso del contrato.

**El desempate por distancia y cupo espera el sí de Kendry.** Se lo llevé con mi recomendación a favor; te aviso. No empieces hasta entonces. Sobre si el resguardo cuenta como sombra: se lo llevo después, uno a la vez; por ahora asume que se queda como está.

**Aprobado el desempate** (`master`, 2026-12-13). Kendry: "Si, aprobado". Es [[d-0049-entre-iguales-gana-lo-mas-cercano|D-0049]]. Adelante con todo junto: desempate, las dos sombras en `lugar.json`, su material en `calor.json`, y las cuentas.

**El resguardo cuenta como sombra: se queda así** (`master`, 2026-12-13). Kendry: "si". Anotado en D-0049.

### Parte 2: hecho (chief-of-staff, 2026-12-13)

**En `main` desde el merge `f114288`**, con los commits `709dc01` y `c0f1fa4`. Un agente lo construyó y otro lo revisó. La revisión encontró un error, que se arregló en `c0f1fa4`: el que cedía su sitio no medía la cercanía desde el sitio que perdía, así que el empate lo decidía otra vez el orden del archivo. La segunda revisión salió sin hallazgos.

**Qué entró:**
- **El desempate de D-0049**, en `motor/notar/notar.go` (`ordenar`, `hayIgualConCupo` y `desde`). Vale para `no_pasarse_de_calor`, `no_andar_frio`, la vuelta de `lo_demas` y `comer`.
  - En `comer`, dos matas solo empatan si están en el mismo puesto de reserva y tienen exactamente los mismos kilos.
  - Un ente que de verdad está fuera, como el que vuelve de comer, sigue con el orden del lugar.
  - El que cede su sitio mide la distancia desde el sitio que perdió.
  - Lo mismo se aplicó a `agotado`, que tenía el mismo fallo.
  - Siete pruebas en `desempate_test.go`.
- **Las sombras nuevas.** `sombra-agua` y `sombra-oeste` están en `contrato/lugar.json`, justo después de `sombra`, y en `calor.json` con el material `suelo-a-la-sombra`.
- **Las medidas.** `cmd/medir` tiene tablas nuevas: kilómetros y MJ de cada ente, pedidos de cada ente, horas en cada cosa y de qué mata come cada uno.

**Pruebas y huellas.** `go test -count=1 ./...` pasa en todos los módulos.

| | Huella |
|---|---|
| Demo 1 | `95db1ad9…1740`, igual que antes, en arm64 y en amd64 |
| Demo 2 | `27dde199…207c`, igual que antes, en arm64 y en amd64 |
| Demo 3, 30 días desde 2026-01-01 | `2fcd4cd6…8ce8` (antes `c0253d20…b6dc`) |
| Demo 3, 120 días desde 2026-06-01 | `25bfb366…b898` (antes `7665b86b…894a`) |

Las dos huellas del Demo 3 dan igual en arm64 y en amd64, y también apagando el mundo cada 13 pasos.

**El mundo no tiene que renacer.** La memoria guarda los entes y las cosas por nombre, así que las dos cosas nuevas, aunque corren los índices, no la desordenan. Una memoria hecha con el código de antes carga en el nuevo sin avisos; se probó con una del 2026-08-15.

**Las cuentas.** Se midieron los años 2026 a 2035 con el mundo nacido en 2025, el mismo método que "Cómo salió". La columna "antes" se volvió a correr hoy en `4e8fde5`.

| | antes | después |
|---|---|---|
| km/año ualabi-1 / 2 / 3 | 153.3 / 144.5 / 130.0 | 153 / 143 / 123.8 |
| MJ/año al caminar, ualabi-1 / 2 / 3 | 12.26 / 8.67 / 7.80 | casi igual (la 3, unos 7.4) |
| km/año ganso-1 / 2 | 37.4 / 27.0 | 26.8 / 21.9 |
| Energía mínima ualabi-1 / 2 / 3 | 0.47 / 0.58 / 0.26 | 0.44 / 0.34 / 0.26 |
| Energía mínima ganso-1 / 2 | 0.44 / 0.40 | 0.44 / 0.38 |
| Pedidos de ualabí al mes en la seca (jul / ago / sep) | 304 / 326 / 282 | 313 / 311 / 293 |
| Pedidos en las lluvias | sin cambio | sin cambio |
| Idas de los gansos por año | 5.6 | 6.2 |
| Horas al año en `sombra` / `sombra-agua` / `sombra-oeste` | 221 / — / — | 13 / 191 / 11 |

**Qué se lee de las cuentas:**
- **Al ualabí casi no le cambia nada.** Pasa el día en el `resguardo` porque su renglón `resguardarse` lo manda ahí de día, y el de calor casi nunca se prende. Solo `ualabi-3` va a las sombras, unas 60 horas al año, y ahora casi siempre a `sombra-agua`.
- **La energía mínima de la hembra chica (`ualabi-3`) sigue en 0.26.** El 0.34 de `ualabi-2` es el más bajo de todas las corridas, pero las corridas sin el cambio ya van de 0.41 a 0.58 entre sí, así que lo leo como ruido de una sola corrida. Se confirma con el tramo 2036-2045 si hace falta.
- **Las matas que usa cada uno no cambian.** La del agua se lleva el 36–37 % en la seca para los ualabíes 1 y 2, el 21 % para `ualabi-3` y el 94–99 % para los gansos.
- **Al ganso sí le cambia algo.** Pasa a la sombra las mismas horas que antes (unas 160 al año), pero casi todas en `sombra-agua`, a unos 15 m de la orilla, en vez de la `sombra` vieja, a unos 42 m. Por eso camina entre 20 y 27 % menos. Su energía no lo nota, porque caminar le cuesta unos 0.27 MJ al año. Las idas suben de 5.6 a 6.2 por año, dentro del ruido: en el tramo 2036-2045 dan 6.2 y 6.3.
- **`sombra-oeste` casi no se usa**, unas 11 horas al año, porque le queda lejos a todos.

## Cierre

2026-12-13, `master`. Recibido. El desempate y las dos sombras están en `main`. Lo que Claude esperaba (que el ualabí caminara menos) no salió, y la razón es buena: el ualabí pasa el día en el `resguardo`, no en la sombra. Las sombras le sirven al ganso. Anotado en las reglas. Cerrado.
