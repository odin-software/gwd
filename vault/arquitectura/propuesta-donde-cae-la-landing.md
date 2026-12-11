---
tipo: propuesta
sesion: arquitecto
fecha: 2026-12-11
estado: propuesta, espera a Kendry
propuso: Claude (arquitecto)
---

# Propuesta — Dónde cae la landing de gwd.systems

Kendry la trabajó en otra computadora con el [[brief-para-gwd-systems|brief]] y la mandó en `~/Downloads/gwd-landing.zip`. El contenido se trabaja después con él; aquí va solo dónde cae.

## Qué es hoy

- Una página estática hecha con **Vite**: `pnpm build` deja una carpeta `dist/` con HTML, JS y CSS. No necesita un servidor propio. Son 12 archivos y unas 1.800 líneas.
- Usa **Three.js 0.187 desde npm**. Las vistas de los demos usan la 0.170 desde un CDN.
- **Tiene su propio mundo de mentira:** cielo (`sky.js`), sol (`sun.js`) y un clima de prueba (`weather.js`), que su comentario declara "NO es la simulación de GWD". Copia los números de Santo Domingo y de Tucson en `places.js`. Su `World` dice: "Lo único que cambia de un lugar a otro es `cfg`". Es la idea de GWD, rehecha aparte.

## Lo que propongo

1. **Vive en el repositorio de GWD, en `landing/`**, al lado de `motor/` y `demos/`. No va en un repositorio propio.
2. **Lo público es lo que se construye, no el repositorio.** A gwd.systems sube solo `landing/dist/`. El repositorio sigue privado, con el vault y el material de terceros adentro.
3. **Entra tal como está.** No se toca su contenido hasta que Kendry lo trabaje.
4. **Con el tiempo, la landing se alimenta del motor en vez de imitarlo.** Son dos pasos, para después:
   - **El clima de mentira se cambia por días de la simulación de verdad, calculados al construir la página.** Una fecha da siempre el mismo día ([[d-0020-el-clima-se-sortea-en-dos-pisos|D-0020]]), así que se pueden dejar los días listos en archivos. No hace falta tener una simulación corriendo en `mimir`.
   - **El cielo y el sol de la landing se juntan con los de `motor/vista/`.** Cuál de los dos sigue, o cómo se mezclan, lo decide `visual`.
5. **Se publica como los otros sitios estáticos de Kendry** (odin.do, taller.odin.do): un push a `main` construye `landing/` en GitHub Actions y entrega `dist/` a `mimir`. Para eso, el repositorio de GWD necesita un remoto privado en GitHub. *(Corregido el 2026-12-11: ya lo tenía, `odin-software/gwd`, privado; al escribir esto no lo vi. Ver [[como-esta-organizado-hoy|Cómo está organizado todo hoy]].)*

## Lo que sale a gwd.systems, y lo que cabe en `mimir`

Agregado el 2026-12-11, con dos cuidados que trajo `master`.

**Nada del vault sale.** El repositorio es privado y `vault/recursos/` tiene material de terceros. El workflow construye solo `landing/` y publica solo `landing/dist/`. Antes de entregar, una comprobación falla si `dist/` trae algo que no salió del build: un archivo de `vault/`, una imagen que no esté en `landing/`, un `.md`. Las imágenes de la página son capturas y clips propios de los demos ([[brief-para-gwd-systems|brief]], "Tres cuidados"), copiadas a `landing/` a propósito, nunca enlazadas desde `vault/recursos/`.

**`mimir` es chico:** 1 vCPU y 961 MB, compartido con unos diez servicios. Medí la simulación del Demo 1 en esta Mac (arm64, 2026-12-11): arranca con **12 MB** de memoria, sube a **19 MB** con 20 personas mirando su flujo a la vez, casi sin CPU, y saca un mes entero de días en menos de un segundo. Es del tamaño de inisherin (~12 MB), así que una simulación en vivo cabría. Aun así recomiendo empezar sin ella:

1. **Primero, días calculados al construir.** No carga `mimir` en nada, no abre ningún puerto nuevo, y como una fecha da siempre el mismo día, se ve igual que en vivo.
2. **En vivo, solo si un día hace falta** (por ejemplo, para ver el mundo "ahora" con más detalle del que cabe en archivos). Va con tres condiciones:
   - **Solo lectura:** sin `/orden`. En internet, cualquiera podría pausar o adelantar el mundo de todos, y eso es intervenir ([[d-0003-quien-mira-nunca-interviene|D-0003]]).
   - **Detrás de nginx, con caché y límite de peticiones**, como `api.teji.do`.
   - **Medida en `mimir` antes de abrirla.**

## Por qué en el mismo repositorio

- **Es la razón de [[a-0002-el-motor-aparte-de-los-demos|A-0002]], otra vez.** El brief pide que la portada sea "un mundo corriendo de verdad" y "el mismo sistema en dos lugares, lado a lado". Eso es el motor y sus mundos. En un repositorio aparte, la landing tendría que copiarlos, que es lo que hace hoy, y cada copia se aleja de lo verdadero. Ya pasó: su clima no es el de GWD.
- **Un solo repositorio sigue sirviendo** ([[d-0012-un-solo-repositorio-con-el-vault-adentro|D-0012]]). Publicar la página no obliga a publicar el repositorio.
- **Lo que cuesta:** el flujo de publicación tiene que construir solo `landing/` y cuidar que nada del vault entre en `dist/`. Se arregla con una comprobación en el workflow.

## Lo que dejo fuera, a propósito

- **El contenido y el aspecto:** se trabajan después con Kendry.
- **Quién es dueña de `landing/`:** toca a dos sesiones (`visual`, por cómo se ve; `master`, por lo que dice), así que lo decide Kendry y lo anota `master` ([[d-0014-como-cooperan-las-sesiones|D-0014]]). Mi recomendación: `visual`, como dueña de una vista más, y el texto de `master` con Kendry.
- **Las otras piezas del [[ecosistema|ecosistema]]**, como el terrario, siguen en conversación.

## Si se aprueba

1. Un encargo a `chief-of-staff` para meter la landing en `landing/`, sin `node_modules` ni `dist`, y comprobar que `pnpm build` funciona.
2. Después, en una pregunta aparte: el remoto en GitHub y la publicación en gwd.systems. Ahí hay pasos que solo Kendry puede hacer: crear el repositorio, el DNS en Cloudflare, y registrar el sitio y su llave en `mimir`.
