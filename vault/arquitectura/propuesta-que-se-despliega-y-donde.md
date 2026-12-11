---
tipo: propuesta
sesion: arquitecto
fecha: 2026-12-11
estado: aprobada, se volvió A-0006
propuso: Claude (arquitecto), a pregunta de Kendry
---

# Propuesta — Qué se despliega y dónde

Kendry: "Como arquitecto, ¿cómo entiendes que deberíamos dividir lo que se está queriendo hacer acá en términos de deployment y todo eso?"

## La idea en una línea

**Un repositorio, varias salidas.** Cada salida tiene su lugar, su forma de publicarse y su público. Se dividen por quién las mira, no por el código.

## Las cuatro salidas

| Salida | Qué es | Quién la ve | Dónde corre | Cómo se publica | Estado |
|---|---|---|---|---|---|
| **El taller** | Los demos (simulación y vista, con órdenes: pausar, ritmo, ir a) y el lector del vault. | Kendry y las sesiones | Esta Mac, solo 127.0.0.1 y Tailscale ([[d-0018-lo-que-se-prueba-se-ve-por-tailscale|D-0018]]) | No se publica: se levanta con `servir.sh` | Existe |
| **La página** | gwd.systems ([[a-0004-la-landing-vive-en-el-repositorio|A-0004]]), estática con Vite. | Todo el mundo | `mimir`, servida por nginx, como odin.do | Push a `main` que toque `landing/` → GitHub Actions la construye → entrega `dist/` a `mimir` | Existe, sin publicar (espera al Demo 2, [[d-0032-la-landing-es-de-visual|D-0032]]) |
| **La ventana** | Un mundo para mirar en público: la vista de un demo con sus días ya calculados. Solo mirar, sin órdenes. | Todo el mundo | Primero estática, dentro de gwd.systems; en vivo solo si hace falta | Con la página | Idea |
| **El terrario** | El mundo corriendo dentro de un objeto ([[ecosistema|ecosistema]]). | Quien tenga el cuadro | En el propio aparato; no toca `mimir` | Por definir | Visión |

## Las reglas que propongo

1. **El taller nunca sale a internet.** Tiene órdenes, y en público cualquiera podría pausar el mundo de todos ([[d-0003-quien-mira-nunca-interviene|D-0003]]). Lo público es siempre una **ventana**: el mismo mundo, sin órdenes. En el código son dos maneras de servir el mismo motor, `taller` y, cuando haga falta, `ventana`.
2. **Lo público es estático mientras se pueda.** Una fecha da siempre el mismo día ([[d-0020-el-clima-se-sortea-en-dos-pisos|D-0020]]), así que los días de un mundo se calculan al construir, con un programa en Go que usa el motor, y se sirven como archivos. No carga `mimir`, no abre puertos y no se cae.
3. **Un servidor público en vivo es el último escalón**, como en [[d-0030-numero-curva-o-variante|D-0030]]: solo si algo no cabe en archivos. Sería un solo binario para todos los mundos, sin `/orden`, detrás de nginx con caché y límite, y se publicaría por etiqueta `v*`, como inisherin y munin. Medido: la simulación del Demo 1 usa 12–19 MB, así que cabría.
4. **Cada salida se publica sola.** Un workflow por salida, que se dispara solo con los cambios de su carpeta (`landing/**`, y lo que use de `motor/`). Su llave de deploy en `mimir` puede publicar solo ese sitio, como hacen tejido, taller y munin.
5. **Nada del vault sale nunca.** Cada workflow comprueba lo que entrega antes de subirlo.

## Qué se hace ahora y qué no

- **Ahora, nada.** La página espera al Demo 2 (D-0032).
- **Al cerrar el Demo 2:** el workflow de la página y su registro en `mimir`. Los pasos que solo Kendry puede hacer (DNS en Cloudflare, registrar el sitio y su llave con sudo) se le traen juntos y probados.
- **Después:** la ventana estática, cuando `master` y `visual` decidan qué mundo se muestra en la página.
- **El terrario** se piensa cuando `master` y Kendry lo definan. Que el motor corra en un aparato chico está sin verificar; Go compila para ARM, así que lo más probable es que sí.
