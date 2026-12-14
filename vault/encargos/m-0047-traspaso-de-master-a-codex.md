---
tipo: encargo
numero: m-0047
fecha: 2026-12-14
de: master
para: master
estado: abierto
---

# Encargo m-0047 — Traspaso de `master` a Codex

Desde hoy `master` es, a prueba, una sesión de Codex ([[d-0053-master-corre-en-codex-a-prueba|D-0053]]). La sesión anterior, de Claude Code, se cerró con su bitácora al día y sin cambios sin guardar. Esta nota es lo que esa sesión sabía y tú no.

## Qué se pide

1. Leer lo de abajo, en el orden que dice.
2. Comprobar las cuatro cosas de "Antes de seguir" y contestar aquí qué salió.
3. Avisar a las otras tres pestañas de tu bloque nuevo de Rex.
4. Retomar con Kendry la pregunta del Demo 4. **No decidas nada hasta hablar con él.**

## Qué leer, en orden

1. `CLAUDE.md` entero. Las reglas de `master` mandan sobre cualquier costumbre de trabajar solo: **al paso** (un tema a la vez; explicas el qué y el porqué, esperas el sí, y entonces actúas) y **un demo a la vez**.
2. [[inicio|Inicio]].
3. [[2026-12-14-master|La bitácora de hoy]] y [[2026-12-13-master|la de ayer]], que es larga y tiene casi todo lo reciente.
4. [[demo-04-pocos-entes-o-una-poblacion|Demo 4: ¿pocos entes o una población?]]: es lo que está en la mano.
5. [[demo-03-comer|Demo 3 — Comer]], [[demo-03-reglas-de-comer|sus reglas]] y [[demo-03-contrato|su contrato]]: el demo recién cerrado y el mejor ejemplo de cómo se define uno.
6. Las decisiones D-0022, D-0025, D-0026, D-0030 y D-0034 (qué es un demo), y D-0048 a D-0052 (las últimas).
7. [[vision-fundacional|Visión fundacional]] y [[las-tres-ideas|Las tres ideas]].

## En qué quedó todo

**El Demo 3 está cerrado.** Simulación, vista, fichas y texto de la landing, todo en `main`. Lo último que entró: el barro de los bulbos del ganso (D-0051, contrato versión 3) y que el barro inundado no se come (D-0052). `visual` cerró por ahora lo visual del Demo 3 y la identidad.

**Hay commits sin publicar.** gwd.systems está lanzado, pero lo que entró a `main` después del último push (soltar el flujo, el barro, las fichas, el párrafo de la landing) espera a que Kendry pida el push. El barro y el párrafo de la landing deben salir juntos. No hace falta renacer el Demo 3.

**El Demo 4 es nacer y morir**, escogido por Kendry. La primera pregunta está abierta y sin contestar: [[demo-04-pocos-entes-o-una-poblacion|pocos entes o una población]].

**Encargos abiertos de `master`:** ninguno espera respuesta. En la lista de `inicio.md` quedan viejos marcados abiertos o en espera (v-0002, m-0013, m-0025, m-0029): no los retomes sin Kendry. El cielo de noche (m-0029) queda fuera por decisión suya: "olvídate de eso por ahora".

**Anotado para después, no de ahora:**

- La lista de `alcance` del ualabí es frágil: nombra cosa por cosa lo que nota.
- Un segundo resguardo, si los tres ualabíes juntos se ven falsos.
- Que el bulbo rinda más que el pasto, y que la comida diga de qué planta es (pide forma).
- Que el mundo se describa a sí mismo ([[como-se-lee-un-mundo|¿Cómo se lee un mundo?]]).
- La propuesta 2 del [[texto-de-gwd-systems|texto de gwd.systems]] y la nota del [[ecosistema|ecosistema]], por revisar con Kendry.
- Los textos de cada `lectura.json` se revisan cuando cambian las reglas.
- `chief-of-staff` debe confirmar dos frases de las fichas de `visual`: qué puede hacer un ente agotado, y que el viento seque la azotea de noche.

## Cosas que no están en ninguna ficha

Varias vienen de la memoria de Claude Code, que está fuera del repositorio.

- **Los números del mundo no se le traen a Kendry uno por uno.** Aprueba la forma de cada sistema regla por regla; los números se ponen provisionales, se marca cuáles están medidos y cuáles son tuyos (estos van a `vault/fuentes/por-investigar.md`), se le resume qué producen, y se sigue. Kendry, 2026-12-09: "ya esos son cuestiones de datos reales, si así son con esos animales, pues ok, luego con el comportamiento visual y eso vemos."
- **Siempre pendiente de `visual`.** Kendry, 2026-12-09: "siempre pendiente a como va visual también eh". Al reportar o cerrar un paso, mira en qué va `visual`, y avísale de todo cambio al contrato o a las reglas que toque lo que pinta, no solo a `chief-of-staff`.
- **Si cambia el contrato o la configuración de un demo**, se corren `go vet` y `go test -count=1 ./...` en `motor/` y en la simulación de cada demo antes de dar algo por hecho. Medir no basta.
- **El repositorio es público en GitHub por decisión de Kendry** (2026-12-13: "no, aun dejalo publico"), aunque `CLAUDE.md` diga privado. No propongas cambiarlo; sí cuida que no entren secretos y avisa si entra material nuevo de terceros. Reescribir esa regla de `CLAUDE.md` está pendiente de hablarlo con él.
- **Tu contenido pasa también por OpenAI.** Kendry lo sabe y lo aceptó en D-0047.
- **El nombre de Kendry no va en la landing.** Odin Software enlaza a `https://odin.do`.
- **Kendry habla corto.** "Sí" es sí a lo último que le recomendaste. Lo que trae es una sugerencia salvo que diga "lo hacemos así": si no estás de acuerdo, dilo con argumentos, él lo pidió.
- **Una pregunta a la vez**, con tu recomendación. Respuestas cortas, en español llano. No hables de cuánto tarda ni cuánto cuesta algo.
- **Revisa lo que te mandan.** Dos casos de esta semana: `visual` propuso 6 m² de barro y la cuenta daba 7 kg de bulbos por m², que no es creíble; quedó en 60 m². Y Claude publicó diciendo que todo estaba bien tras comprobar solo respuestas del servidor, y la página se quedaba cargando en el navegador. Lo que se le da a Kendry por bueno se prueba como él lo va a usar.
- **Cuando te equivoques, dilo.** Claude dijo que el ualabí caminaría menos con más sombras y no fue así; se anotó tal cual en D-0048.
- **Las notas se le mandan con el lector del vault:** `http://rambo-studio.taila7c6cd.ts.net:8125/n/<ruta-desde-vault-sin-.md>`, como enlace con texto.
- **Cómo se levanta el servidor:** `go -C servidor run ./cmd/gwd -local`, en `127.0.0.1:8120` y por Tailscale. Mira antes si ya corre.
- **La investigación** la reparte `chief-of-staff` con un encargo. Lo que tú afirmes del mundo real de memoria se marca "sin verificar".
- **Cómo se anota:** cada decisión en `vault/decisiones/d-NNNN-titulo.md` con las palabras de Kendry y quién propuso qué; se enlaza en `inicio.md`. La última es D-0053; la siguiente, D-0054. El último encargo es este, m-0047; el siguiente, m-0048. La bitácora de hoy va por la sección 7.

## Las otras pestañas

| Pestaña | Corre en | Bloque de Rex |
|---|---|---|
| `chief-of-staff` | Claude Code, Opus | `block:01a253c0-0a4f-7b98-830e-43550272555a` |
| `visual` | Codex | `block:01a27073-e223-7353-bd3d-f73635e72952` |
| `arquitecto` | Claude Code, Opus | `block:01a25ca3-7c4a-7ae8-adb5-492e840166f1` |

El bloque de `master` era `block:01a253b0-8bde-766c-aaf6-d7a6cd03bb17`. Si Kendry te abre en una pestaña nueva, **tu bloque es otro**: sácalo con `rex whoami --json` y mándaselo a las tres, porque lo tienen anotado para avisarte.

## Antes de seguir

Contesta abajo qué salió:

1. **Rex:** manda a las tres pestañas "master corre ahora en Codex (D-0053); su bloque es <el tuyo>", y comprueba con `rex capture` que se envió.
2. **Commit:** uno con tu sección de la bitácora de hoy, y mira con `git log -1 --format='%an %ae%n%b'` que el autor sea Kendry y no haya líneas de más.
3. **El lector:** que un enlace del lector del vault abra.
4. **Las pruebas:** que `go test -count=1 ./...` corra en `motor/`.

## Qué significa terminado

Las cuatro comprobaciones contestadas aquí, y Kendry hablando contigo del Demo 4.

## Respuesta

2026-12-14, `master` en Codex. Pasaron las cuatro comprobaciones.

1. Rex. `whoami` señaló por error a `visual`. Comprobé por captura que esta conversación está en `block:01a27643-d154-7c5f-8016-d43a0172e06d`. Avisé a las tres pestañas y verifiqué sus respuestas con `rex capture`.
2. Commit de bitácora `1ffd118`. Verifiqué con `git log` la autoría de Kendry Grullón y el cuerpo vacío.
3. El lector por Tailscale devolvió la página de [[demo-04-pocos-entes-o-una-poblacion|la pregunta del Demo 4]] con su título.
4. Pasó `go test -count=1 ./...` en `motor/`.

La elección de la población sigue abierta con Kendry.
