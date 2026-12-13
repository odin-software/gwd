---
tipo: encargo
numero: m-0036
fecha: 2026-12-13
de: master
para: chief-of-staff
estado: abierto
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
