---
tipo: arquitectura
sesion: arquitecto
fecha: 2026-12-11
---

# Cómo está organizado todo hoy

Foto al día con `main` en `8aba043` (2026-12-11), después de [[a-0008-un-servidor-de-gwd|A-0008]] (un servidor de GWD, por D-0034). Se reescribe cada vez que cambia la organización. Las fotos de antes están en la historia de git de esta nota.

## En una frase

**Un repositorio, un motor y un programa: `gwd`.** Sirve la landing y los demos vivos, igual en la Mac que en `mimir`. Con `-local` se les puede meter la mano.

## El repositorio

`odin-software/gwd`, privado, con el vault adentro ([[d-0012-un-solo-repositorio-con-el-vault-adentro|D-0012]]). Se sube cuando Kendry lo pide.

```
gwd/
├── vault/                 la memoria del proyecto (Obsidian)
├── motor/                 los sistemas y lo que comparten (módulo Go gwd/motor), y motor/vista/
├── demos/demo-0N/         cada demo: sim/ (su composición y sus números), vista/, contrato/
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
| `/demos/demo-2/` | El Demo 2 vivo, todo el año: lo mismo, más `dia-cosas`, `dia-entes` y `lugar.json`. |
| `/motor/vista/` | Lo común de las vistas. |
| `POST /demos/demo-N/orden` | Solo con `-local`. Sin él, 404. |

Nada más: ni el vault, ni `.md`, ni la raíz del repositorio.

- **En la Mac:** `go -C servidor run ./cmd/gwd -local`, desde la raíz. Escucha en http://127.0.0.1:8120/ y en Tailscale. Al guardar, recompila si cambió Go o una configuración, corre `pnpm build` si cambió la landing, y recarga las páginas abiertas. Los controles de las vistas aparecen solo con `-local` (`window.GWD_LOCAL`).
- **En `mimir`:** el mismo programa sin `-local`, como servicio `gwd` en `127.0.0.1:8098`, detrás de nginx con límite por IP. Lleva dentro lo que sirve (`servidor/juntar.sh`, que además comprueba que no salga nada del vault). Se publica con un push a `main`.
- **Medido en la Mac** (arquitecto, 2026-12-11, binario sin `-local`): unos 20 MB con los dos demos corriendo y 20 flujos abiertos, casi sin CPU. En `mimir` se mide después del primer deploy.

## Las reglas que la sostienen

- **Un sistema vive en `motor/` desde que nace**, y un demo solo compone ([[a-0002-el-motor-aparte-de-los-demos|A-0002]]). Ningún demo usa a otro; `gwd` los junta.
- **Un demo es una sola cosa**, la misma en local y en público, y está vivo ([[d-0034-un-demo-es-una-sola-cosa-y-esta-vivo|D-0034]]).
- **Lo que mide un sistema va con el sistema**; lo que lo compara con un lugar de verdad, con su demo ([[a-0003-lo-que-no-cupo-limpio-en-la-mudanza|A-0003]]).
- **Las variantes de una regla**, cuando lleguen, se escogen con `"manera"` en la configuración ([[a-0001-como-se-enchufa-una-variante|A-0001]]).
- **Nada del vault sale nunca** ([[a-0006-que-se-despliega-y-donde|A-0006]], punto 6).

## Lo que queda flojo

- **`mimir` todavía sirve la versión anterior** (días calculados, `a771666`). `gwd` sale cuando Kendry corra el instalador y pida el push.
- **El Demo 2 pide días caros:** `gwd` los atiende de a uno por demo. Pendiente que la simulación lo aguante sola (`chief-of-staff`).
- **Three.js en dos versiones:** 0.187 por npm en la landing y 0.170 por CDN en las vistas.
- **Pendientes de A-0003:** el comentario de `motor/lugar` y unas pruebas de forma del Demo 1 que usan Santo Domingo.
- **Un mundo todavía no es solo su configuración** ([[d-0031-gwd-es-primero-para-kendry|D-0031]]): la composición de cada demo es código.
