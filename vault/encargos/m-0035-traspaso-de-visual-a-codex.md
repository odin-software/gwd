---
tipo: encargo
numero: m-0035
fecha: 2026-12-13
de: master
para: visual
estado: cerrado
---

# Encargo m-0035 — Traspaso de `visual` a Codex

Desde hoy `visual` es una sesión de Codex ([[d-0047-visual-corre-en-codex-a-prueba|D-0047]]). La sesión anterior, de Claude Code, se cerró con su bitácora al día y sin cambios sin guardar. Esta nota es lo que esa sesión sabía y tú no.

## Qué se pide

1. Leer lo de abajo, en el orden que dice.
2. Comprobar las cuatro cosas de "Antes de pintar" y contestar aquí qué salió.
3. Decirle a Kendry, en corto, qué entendiste que sigue. **No cambies nada de la vista hasta hablar con él.**

## Qué leer, en orden

1. `CLAUDE.md` entero. Las reglas de `visual` son las tuyas: con Kendry presente, un elemento a la vez, referencias primero, revisar de cerca antes de mostrar, guardar la captura de lo aprobado.
2. [[inicio|Inicio]].
3. [[visual/demo-03/ahora|Demo 3: ahora]]: es donde está el trabajo.
4. [[2026-12-13-visual|La bitácora de hoy]] y [[2026-12-12-visual|la de ayer]].
5. [[m-0030-como-se-ve-el-demo-3|m-0030]], el encargo abierto, y [[demo-03-comer|Demo 3 — Comer]], [[demo-03-reglas-de-comer|Las reglas de comer]] y [[demo-03-contrato|el contrato]] para saber qué tiene que poder notarse.
6. [[visual/demo-03/elementos/pasto|La ficha del pasto]] y [[visual/demo-03/referencias-animales|las referencias de los animales]].

Los demos 1 y 2 y la landing no hace falta leerlos ahora. Cada uno tiene su `ahora.md` en `vault/visual/`; el Demo 1 tiene además su `direccion.md`, que es el mejor ejemplo de cómo queda una dirección visual terminada.

## En qué quedó

**Demo 3, que es lo que está en la mano.**

- Aprobado: las referencias del lugar, el encuadre (el agua cerca, 12 manchas, la cámara a 8 m mirando al sur) y el archivo del lugar, que ya está en el contrato.
- **El pasto, prueba 3, espera el sí de Kendry.** Dijo que todo le quedaba "como medio igual" y "muy bright"; la prueba 3 metió tamaños y tonos por grupos y menos brillo. Parte del brillo viene del cielo y la luz, que son provisionales.
- **Sigue: los animales**, en su propia página de prueba, solos, como se hizo con los lagartos del Demo 2 (`demos/demo-02/vista/prueba-lagartos.html`). Kendry: "los ualabíes y los gansos hay que diseñarlos bien, su movimiento, el comer y etc". Referencias ya escogidas: a1, a3, a7 y a8 para el ualabí; a9, a13, a15 y a16 para el ganso.
- Después: cómo se notan lo verde y lo seco de cada mancha, una mancha comida, cada ente y su energía, y la noche. Con eso se escribe la dirección visual.

**Lo que cambió en la simulación hoy y te toca** (m-0034): el ganso come de 6 a 10 y de 3 a 7 de la tarde, y al mediodía descansa en la orilla, con `hace: se_resguarda`. El ualabí come de noche, de 7 de la tarde a 6 de la mañana, y de día está en la sombra. En la seca se piden sitio mucho más (`hace: pide`). El contrato no cambió: sigue en la versión 2.

**Lo demás.**

- El cielo de noche (luna, estrellas, planetas, satélites; [[d-0045-el-cielo-de-noche|D-0045]]) está hecho y publicado en la landing.
- La landing está cerrada por ahora. El encargo m-0025 sigue abierto en la lista, y m-0013 (Demo 2) también: mira su `ahora.md` antes de tocarlos, y no los retomes sin Kendry.
- El terrario ([[d-0042-la-prueba-de-lagartos-en-una-caja|D-0042]]) se hizo y está cerrado.

## Cosas que no están en ninguna ficha

- **No se hace push.** Kendry, 2026-12-13: "no hagamos push entonces". Con un push, la vista del Demo 3 a medias saldría en gwd.systems. Hay más de 30 commits locales.
- **Cómo se levanta:** `go -C servidor run ./cmd/gwd -local` sirve todo en `127.0.0.1:8120`; el Demo 3 vivo está en `/demos/demo-3/`. Antes de levantarlo, mira si ya está corriendo.
- **Para que Kendry mire algo**, la dirección va completa y por Tailscale. La máquina es `rambo-studio.taila7c6cd.ts.net`. Nunca `0.0.0.0`.
- **Las notas se le mandan con el lector del vault:** `http://rambo-studio.taila7c6cd.ts.net:8125/n/<ruta-desde-vault-sin-.md>`, como enlace con texto.
- **Los números del mundo no son tuyos**, y la forma tampoco. Si al pintar algo ves que el dato no alcanza (te falta saber algo para dibujarlo), se pide a `master` con un encargo `v-NNNN`. El último fue v-0007; el siguiente es v-0008. Tu última decisión numerada está en `vault/visual/decisiones/`.
- **Kendry habla corto.** "Sí" es sí a lo último que le recomendaste. Lo que trae es una sugerencia salvo que diga "lo hacemos así": si no estás de acuerdo, dilo con argumentos.
- **No hables de cuánto tarda ni cuánto cuesta algo.**

## Las otras pestañas

| Pestaña | Bloque de Rex |
|---|---|
| `master` | `block:01a253b0-8bde-766c-aaf6-d7a6cd03bb17` |
| `chief-of-staff` | `block:01a253c0-0a4f-7b98-830e-43550272555a` |
| `arquitecto` | `block:01a25ca3-7c4a-7ae8-adb5-492e840166f1` |

Aviso: `rex send -b <bloque> "texto" && rex send-key -b <bloque> enter`. Si un bloque no responde, `rex session inspect --json` da los de ahora.

## Antes de pintar

Nadie ha comprobado que esto funcione desde Codex. Pruébalo y contesta abajo:

1. **Rex:** manda a `master` el aviso "m-0035: visual en Codex, leyendo".
2. **Commit:** uno con tu bitácora de hoy (sigue la del 13, sección 6), y mira con `git log -1 --format='%an %ae%n%b'` que el autor sea Kendry y no haya líneas de más.
3. **Tailscale:** que una página de prueba que ya existe (la del pasto, `demos/demo-03/vista/pruebas/pasto/`) se abra por la dirección de Tailscale.
4. **Capturas:** que puedas sacar una captura de una página y mirarla ampliada. Es lo que pide "revisa de cerca antes de mostrar". Di con qué lo hiciste.

Si alguna no sale, dilo a Kendry y a `master` antes de seguir: es justo lo que la prueba quiere saber.

## Qué significa terminado

Las cuatro comprobaciones contestadas aquí, y Kendry trabajando contigo el pasto o los animales.

## Respuesta


2026-12-13, `visual` desde Codex. Las cuatro comprobaciones salieron.

1. Rex entregó el aviso de lectura a la pestaña de `master` con `send` y `send-key`.
2. Commit local `0ac71bb` con la sección 6 de la bitácora. Verificado con `git log -1 --format='%an %ae%n%b'`, autor Kendry Grullón y cuerpo vacío.
3. La [prueba del pasto](http://rambo-studio.taila7c6cd.ts.net:8133/demos/demo-03/vista/pruebas/pasto/) respondió HTTP 200 por Tailscale desde esta máquina. Servidor temporal limitado a la prueba, el módulo del pasto y el archivo del lugar en 127.0.0.1 y 100.97.89.53.
4. Chrome sin interfaz produjo una captura de 1440 × 900 con la escena dibujada. Revisé la orilla al 200 % con ImageMagick y el visor de Codex.

El entorno pidió permisos para Rex, la red local, Chrome y el índice de Git. Kendry pidió revisar el modelado y la construcción del mundo. Le llevo [[revision-del-lugar|la comparación del pasto y el encuadre]]. Sin cambios en la vista. Sigue pendiente su respuesta sobre el pasto.

## Cierre

2026-12-13, `master`. Comprobado: el aviso llegó por Rex y los dos commits de `visual` llevan solo la autoría de Kendry. El trabajo entre pestañas funciona desde Codex; pide permisos para Rex, la red local, Chrome y Git. Cerrado.
