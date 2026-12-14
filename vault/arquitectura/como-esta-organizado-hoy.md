---
tipo: arquitectura
sesion: arquitecto
fecha: 2026-12-12
---

# Cómo está organizado todo hoy

Foto al día con `main` en `1f7d425`, publicada en gwd.systems el 2026-12-14 (03:03 UTC), después de [[a-0008-un-servidor-de-gwd|A-0008]] (un servidor de GWD, por D-0034), [[a-0009-la-memoria-de-un-mundo|A-0009]] (la memoria de un mundo), [[a-0010-donde-vive-la-visita|A-0010]] (la visita) y [[a-0011-lo-flojo-de-diciembre|A-0011]]. El Demo 3 nació en público con ese despliegue, el primero que lo lleva. Lanzada a los buscadores el mismo día (`Oculto = false`, 99daaec): ya no salen `X-Robots-Tag` ni un `robots.txt` que lo prohíba. Se reescribe cada vez que cambia la organización. Las fotos de antes están en la historia de git de esta nota.

## En una frase

**Un repositorio, un motor y un programa: `gwd`.** Sirve la landing y los demos vivos, igual en la Mac que en `mimir`. Con `-local` se les puede meter la mano.

## El repositorio

`odin-software/gwd`, privado, con el vault adentro ([[d-0012-un-solo-repositorio-con-el-vault-adentro|D-0012]]). Se sube cuando Kendry lo pide.

```
gwd/
├── vault/                 la memoria del proyecto (Obsidian)
├── motor/                 los sistemas y lo que comparten (módulo Go gwd/motor), y motor/vista/
├── demos/demo-0N/         cada demo: sim/config/ (su mundo en archivos) y sus herramientas, vista/, contrato/ (lugar.json y datos.json)
├── landing/               la página de gwd.systems (Vite); dueña: visual (D-0032)
├── servidor/              gwd: junta todo y lo sirve (módulo Go gwd/servidor)
├── despliegue/gwd-systems/   lo de mimir: servicio, nginx, deploy
├── .github/workflows/gwd.yml
└── herramientas/lector/   el lector del vault
```

## `gwd`

| Ruta | Qué |
|---|---|
| `/` | La landing. Su portada mira al Santo Domingo y al Tucson que están corriendo (`landing/src/world/vivo.js`). |
| `/demos/demo-1/` | El Demo 1 vivo: su vista y sus datos (`estado`, `flujo`, `dia`, `dia-cerca`). |
| `/demos/demo-2/` | El Demo 2 vivo, todo el año: `estado`, `flujo` y `lugar.json`. Sin días enteros desde A-0011. |
| `/demos/demo-3/` | El Demo 3 vivo, con memoria: `estado`, `flujo` y `lugar.json`. No sirve días enteros. |
| `/mundos/` | El catálogo de los mundos ([[a-0010-donde-vive-la-visita\|A-0010]]). |
| `/mundos/<lugar>/` | La lectura de un mundo (`santo-domingo`, `tucson`, `fogg-dam`): una sola página de `landing/` que enmarca `/demos/demo-N/?panel=0` y lee de `window.vista.lectura`. |
| `/motor/vista/` | Lo común de las vistas. |
| `POST /demos/demo-N/orden` | Solo con `-local`. Sin él, 404. |

Nada más: ni el vault, ni `.md`, ni la raíz del repositorio.

- **En la Mac:** `go -C servidor run ./cmd/gwd -local`, desde la raíz. Escucha en http://127.0.0.1:8120/ y en Tailscale. Al guardar, recompila si cambió Go o una configuración, corre `pnpm build` si cambió la landing, y recarga las páginas abiertas. Los controles de las vistas aparecen solo con `-local` (`window.GWD_LOCAL`).
- **En `mimir`:** el mismo programa sin `-local`, como servicio `gwd` en `127.0.0.1:8098`, detrás de nginx con límite por IP. Lleva dentro lo que sirve (`servidor/juntar.sh`, que además comprueba que no salga nada del vault). Se publica con un push a `main`.
- **La memoria (A-0009):** solo la tienen los mundos que traen un sistema con memoria; hoy, el Demo 3. Una goroutine es la única dueña del mundo y lo hace avanzar paso a paso; `estado` y `flujo` leen la última foto. La memoria se guarda cada 10 minutos del mundo y al apagarse, en `.gwd/demo-3.snapshot.json` en la Mac (git la ignora) y en `/var/lib/gwd/demo-3.snapshot.json` en `mimir`, que entra sola al respaldo diario. Al arrancar, el mundo se pone al día con el clima que hubo: tarda unos 13 s por año en la Mac Studio. Si la memoria está dañada, solo cae el Demo 3. Para renacer se cambia `nacimiento` en `demos/demo-03/sim/config/demo.json` con un commit, o se usa la orden `renacer` con `-local`.
- **Medido en `mimir` con los tres demos** (2026-12-14, recién desplegado): 10 MB de cgroup (pico de 13 MB) y 16 MB de RSS, con `MemoryMax=64M`. El día anterior, con dos demos, `gwd` gastó 2,5 minutos de CPU en 24 horas.
- **Medido antes:** en la Mac, unos 20 MB con los dos demos y 20 flujos abiertos; en `mimir`, al primer deploy, 6 MB de cgroup y 12 MB de RSS (`MemoryMax=64M`).

## Las reglas que la sostienen

- **Lo que sirve a todos los mundos es del sitio (`landing/`), y lo que depende de un mundo va con su demo** ([[a-0010-donde-vive-la-visita|A-0010]]): `lectura.json` y `mundo.webp` en su vista. El panel y la vista solo se hablan por `window.vista.lectura` (`datos()` y `posiciones()`).
- **Un mundo es su configuración** ([[a-0012-un-mundo-es-su-configuracion|A-0012]]). `demo.json` lista los sistemas del mundo, en orden, con su archivo, su `manera` y su `por_cada`. `motor/armar` los construye desde su catálogo, y el pegado vive en cada sistema. El contrato también es un archivo, `contrato/datos.json`, que lee `motor/servir`. Los demos ya no traen `armar` ni `DatosDe`. Solo el Demo 1 conserva un servidor, por sus días enteros.
- **Un solo servidor de demo, `motor/servir`** ([[a-0011-lo-flojo-de-diciembre|A-0011]]), con `estado`, `flujo`, `orden` y el dueño de un mundo con memoria. Al Demo 1 le quedan sus días. Las vistas toman three.js 0.187.0 de `motor/vista/three/`, que sirve `gwd`.
- **Un sistema vive en `motor/` desde que nace**, y un demo solo compone ([[a-0002-el-motor-aparte-de-los-demos|A-0002]]). Ningún demo usa a otro; `gwd` los junta.
- **Un demo es una sola cosa**, la misma en local y en público, y está vivo ([[d-0034-un-demo-es-una-sola-cosa-y-esta-vivo|D-0034]]).
- **Lo que mide un sistema va con el sistema**; lo que lo compara con un lugar de verdad, con su demo ([[a-0003-lo-que-no-cupo-limpio-en-la-mudanza|A-0003]]).
- **Las variantes de una regla** se escogen con `"manera"` en la configuración ([[a-0001-como-se-enchufa-una-variante|A-0001]]). Las primeras son `repaso` y `seguir`, en `notar` y en `mojarse`.
- **Se recalcula lo que sale del instante y se guarda solo lo que no sale de ahí**, por nombre ([[a-0009-la-memoria-de-un-mundo|A-0009]]). Apagar y ponerse al día da lo mismo, bit por bit, que no apagar.
- **Nada del vault sale nunca** ([[a-0006-que-se-despliega-y-donde|A-0006]], punto 6).

## Lo que queda flojo

- **Comentarios del motor que todavía nombran demos:** en `clima.go`, `tiempo.go`, `mojarse.go`, `nombres.go` y `calor.go`. Se arreglan cuando se toquen esos archivos.
- **Falta medir cuánto tarda el Demo 3 en ponerse al día en `mimir`:** nació en el último despliegue y todavía no ha tenido que hacerlo. Se mide en el próximo.
- **Las vistas siguen siendo código de cada mundo.** Qué parte de ellas puede ser común es otra conversación, con `visual`.
- **El Demo 1 es el único que todavía lee días enteros** (`/dia`, `/dia-cerca`) y por eso conserva un servidor propio. Si su vista pasara a leer del flujo, como las otras dos, ese código desaparecería. Le tocaría a `visual`; no corre prisa.
