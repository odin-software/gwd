---
tipo: indice
sesion: chief-of-staff
---

# Construcción — índice

La wiki de la sesión `chief-of-staff`: lo que se construye, cómo se repartió y lo que enseñó cada agente. Es un registro histórico: cada afirmación lleva su fecha y, si es de código, su commit.

## Decisiones

- [[c-0001-como-trabaja-chief-of-staff|C-0001 — Cómo trabaja chief-of-staff en GWD]] — 2026-11-29. Adaptación de Inisherin con ajustes; merge revisado; retros solo tras tropiezos. Desde el 2026-12-07, lo de `hc` lo reemplaza C-0002.
- [[c-0002-subagentes-en-vez-de-hc|C-0002 — Subagentes de Claude Code en vez de `hc`]] — 2026-12-07. Baja [[d-0016-las-sesiones-viven-en-rex|D-0016]]: pestaña de Rex, subagentes en Opus (worktree si escriben código), encargos estrechos, avisos con `rex send`.

## Encargos

- Recibidos: [[m-0002-como-es-un-dia-de-clima-en-santo-domingo|m-0002 — Cómo es un día de clima en Santo Domingo]] — respondido el 2026-11-29 con [[un-dia-de-clima-en-santo-domingo|Un día de clima en Santo Domingo]], con el testimonio de Kendry ([[preguntas-para-kendry|siete preguntas]]).
- Recibidos: [[m-0003-los-animos-del-dia|m-0003 — Los ánimos del día, contados]] — respondido el 2026-12-08 con [[animos-del-dia|Los ánimos del día, contados]].
- Recibidos: [[m-0004-las-nubes-por-animo-y-hora|m-0004 — Las nubes por ánimo y hora]] — respondido el 2026-12-08 con [[nubes-por-animo-y-hora|Las nubes por ánimo y hora]].
- Recibidos: [[m-0007-la-lluvia-en-las-cercanias|m-0007 — La lluvia en las cercanías]] — respondido el 2026-12-08 con [[lluvia-en-las-cercanias|La lluvia en las cercanías]].
- Recibidos: [[m-0005-construir-la-simulacion-del-demo-1|m-0005 — Construir la simulación del Demo 1]] (cambió el mismo día: contrato v3, `lluvia_cerca`), respondido el 2026-12-08 con el merge `d6bba2f`.
- Recibidos: [[m-0006-go-contra-rust-medido|m-0006 — Go contra Rust, medido]] respondido el 2026-12-08 con [[go-contra-rust|Go contra Rust, medido]] (merge `aa1cd40`).
- Recibidos: [[m-0009-cuatro-ajustes-a-la-simulacion|m-0009 — Los cuatro ajustes a la simulación]] — respondido el 2026-12-08 con el merge `b07c95c` y [[cuatro-ajustes|Los cuatro ajustes]]. Quedan abiertos julio a septiembre.
- Recibidos: [[m-0010-por-que-julio-a-septiembre-salen-secos|m-0010 — Por qué julio a septiembre salen secos]] — respondido el 2026-12-08 con [[julio-a-septiembre|Julio a septiembre]]: es la regla (más agua por aguacero), no la estación.
- Recibidos: [[m-0011-el-agua-de-cada-aguacero-por-mes|m-0011 — El agua de cada aguacero, por mes]] — hecho el 2026-12-08 en el commit `0d50078`, revisado (arreglo de una prueba en `bf7016d`) y en `main` desde el merge `39c9343`, con [[agua-por-mes|El agua de cada aguacero, por mes]]: julio a septiembre al 87 % de su normal, el año al 96 %.
- Recibidos: [[m-0012-el-desierto-de-sonora|m-0012 — El desierto de Sonora]] — investigado el 2026-12-08 por dos agentes (lugar y clima; seres y piedra); nota para Kendry en [[el-desierto-de-sonora|El desierto de Sonora]], notas de trabajo en `investigacion/m-0012/`. Recomendado: Tucson Mountains con KTUS; chuckwalla y lagarto espinoso.
- Recibidos: [[m-0014-el-clima-de-tucson-contado|m-0014 — El clima de Tucson, contado]] — hecho el 2026-12-08 (commits `b414ef0`…`7628dd0`), revisado (arreglos menores en `bbe789a`, `7628dd0`) y en `main` desde el merge `a28c614`, con [[clima-de-tucson|El clima de Tucson]]: `config/tucson.json` corre sin cambios de código; los tres ánimos sirven; no cupo sobre todo la variación entre años, la memoria entre días y las ráfagas.
- Recibidos: [[m-0015-el-vault-en-el-celular|m-0015 — El vault en el celular]] — hecho el 2026-12-09 (`4d06fde`), revisado (arreglos en `14caa0c`) y en `main` desde el merge `f97f550`; instalado como LaunchAgent el mismo día. Cómo funciona: [[lector-del-vault|El lector del vault]].
- Recibidos: [[m-0016-tres-cambios-al-clima|m-0016 — Tres cambios al clima]] — hecho el 2026-12-09 (`83faac3`…`14c5218`), revisado sin arreglos de código (aclaración de `desvio_del_dia`, ya no tope con arrastre, en el commit de respuesta) y en `main` desde el merge `fe09ac3`, con [[tres-cambios|Tres cambios al clima]]. Huellas nuevas 2026: Santo Domingo `8fc93869…e997`, Tucson `9a72caa8…59f0`. Quedan para decidir: las noches demasiado frescas tras un aguacero, las tormentas lejanas (39 tardes con rayos, no 59), el número de mitad de mes.
- Recibidos: [[m-0018-cuanto-enfria-un-aguacero-de-noche|m-0018 — Cuánto enfría un aguacero de noche]] — medido el 2026-12-09, con [[enfriamiento-por-hora|Cuánto enfría un aguacero según la hora]]: de noche casi no enfría; propuesta de regla (el corte por lo alto que va el día), probada solo en una copia fuera del repositorio.
- Recibidos: [[m-0019-el-corte-del-aguacero-por-hora|m-0019 — El corte del aguacero, por hora]] — hecho el 2026-12-09 (`1109c28`…`bd9f55c`), revisado sin arreglos y en `main` desde el merge `8ed4627`, con [[corte-por-hora|El corte del aguacero, por hora]]. Huellas 2026: Santo Domingo `61a2176d…643a`, Tucson `fe1228b0…475e`, Demo 2 `46dfe2d0…7239`.
- Recibido: [[m-0020-dos-cambios-a-notar-y-reaccionar|m-0020 — Dos cambios a notar y reaccionar]], 2026-12-09 (sale con cualquier cosa al sol; `resguardarse` en `manda`, contrato v3). Espera al merge de a-0001, que muda `notar` al motor. Hecho el 2026-12-09, revisado sin arreglos, en `main` desde el merge `3ee2778`, con [[dos-cambios|Dos cambios a notar y reaccionar]]. Huella Demo 2: `f8e6c39c…cb54`.
- Recibidos: [[m-0017-construir-el-demo-2|m-0017 — Construir el Demo 2]] — hecho el 2026-12-09 (`d60b256`, `0f31487`), revisado (arreglos en `31ff4e3`) y en `main` desde el merge `ddc15e4`, con [[demo-02-simulacion|La simulación del Demo 2]]. Huella 2026: `4df29685…bb94`. Doce puntos de forma para decidir con Kendry.
- Recibido: [[a-0001-sacar-el-motor-a-su-carpeta|a-0001 — Sacar el motor a su carpeta]] (de `arquitecto`, A-0002), 2026-12-09. Espera al merge de m-0019. Mudanza pura: huellas iguales bit por bit. Sumado por `arquitecto`: servir la vista (`/vista/`, `/contrato/`, `/motor/vista/`) va en `motor/taller`, una vez para los dos demos. Hecho el 2026-12-09, revisado sin arreglos, en `main` desde el merge `f763087`: el motor vive en `motor/` (módulo `gwd/motor`); las huellas no cambiaron.
- Recibido: [[a-0003-meter-la-landing-en-landing|a-0003 — Meter la landing en landing/]] (de `arquitecto`, A-0004), 2026-12-11. Hecho el mismo día y revisado sin arreglos; está en `main` desde el merge `60d9b06`. La landing de Kendry entró tal cual, se construye sin cambios y `dist/` sale limpio. No se publicó nada.
- Recibido: [[a-0004-publicar-gwd-systems|a-0004 — Publicar gwd.systems]] (de `arquitecto`), 2026-12-11. Hecho el mismo día y revisado (un arreglo menor). Está en `main` desde el merge `d9eb45f`: `.github/workflows/landing.yml` y `despliegue/gwd-systems/`, oculto a los buscadores con `GWD_OCULTO`. Espera los pasos de Kendry: DNS, secretos, instalar en `mimir` y el push. Después, comprobar las dos direcciones y anotarlo en su `CLAUDE.md` global.
- Recibido: [[a-0005-el-programa-que-saca-los-dias|a-0005 — El programa que saca los días]] (de `arquitecto`, A-0005), 2026-12-11. Hecho el mismo día y revisado; está en `main` desde el merge `6c97671`. Trae `demos/demo-01/sim/cmd/dias`, que da los mismos bytes que `/dia` (`servidor.DiaCSV`), y el paso que saca los días en `landing.yml`. La huella de Santo Domingo no cambió. La portada carga el día de hoy sin avisos de que falte.
- Recibido: [[m-0021-el-ano-entero-de-tucson|m-0021 — El año entero de Tucson]], 2026-12-11. Hecho el mismo día y revisado; está en `main` desde el merge `b7c6f6a`, con la nota [[el-ano-entero-de-tucson|El año entero de Tucson]]. Solo cambiaron números. La huella del Demo 2 de la semana del 2026-04-10 es ahora `40130ffc…9115`. Quedan sin construir las heladas, el frente, la nieve y los inviernos distintos.
- Recibido: [[a-0007-los-dias-de-los-dos-demos|a-0007 — Los días de los dos demos]] (de `arquitecto`, A-0007), 2026-12-11. Hecho el mismo día y revisado; está en `main` desde el merge `7526aca`. No se publica sin a-0008 de `visual`.
- Recibido: [[a-0009-los-csv-comprimidos-en-gwd-systems|a-0009 — Los CSV comprimidos en gwd.systems]] (de `arquitecto`), 2026-12-11. Hecho el mismo día y revisado; está en `main` desde el merge `2d70609`. Es un snippet de `/dias/` y una línea agregada al vhost que modificó certbot; además, sin los demos solo sale la serie `dia`. Falta que Kendry corra el instalador en `mimir`.
- Recibido: [[m-0023-el-desvio-del-dia-por-epoca|m-0023 — El desvío del día, por época]], 2026-12-11. Hecho el mismo día y revisado; está en `main` desde el merge `1d8cc69`, con la nota [[el-desvio-por-epoca|El desvío del día, por época]]. Tucson tiene ahora unas 9 heladas al año, contra 10 en la estación. Santo Domingo no cambió. El Demo 2 cambia dos números en 0.1 por la memoria de marzo.
- Recibido: [[a-0011-el-servidor-gwd|a-0011 — El servidor gwd]] (de `arquitecto`, A-0008, D-0034), 2026-12-11. Hecho y revisado; está en `main` desde el merge `fc5648b` y se publicó con el run `48907768157`. Es un solo `gwd` para la landing y los demos vivos. Reemplaza a a-0005, a-0007 y a-0009.
- Recibido: [[m-0026-un-pastizal-con-epoca-seca|m-0026 — Un pastizal con época seca]] (de `master`), 2026-12-11. Respondido con [[la-sabana-de-darwin|La sabana de Darwin]] (`f53f2bf`): el Top End, el ualabí ágil y el ganso urraca; quedan cinco decisiones para `master`.
- Recibido: [[m-0029-la-luna-y-el-cielo-de-noche|m-0029 — La luna y el cielo de noche]] (de `master`), 2026-12-12. La luna está en `main` (Meeus; contra Horizons se equivoca 0,015° como mucho). Respondido también con [[el-cielo-de-noche-en-santo-domingo|El cielo de noche en Santo Domingo]].
- Recibido: [[m-0031-el-brillo-del-cielo-en-el-archivo-del-lugar|m-0031 — El brillo del cielo, en el archivo del lugar]] (de `master`), 2026-12-12. En `main` desde el merge `1401b0a`: el bloque `cielo` en el `lugar.json` de los dos demos; `gwd` sirve el del Demo 1; la configuración que se moja del Demo 1 pasó a llamarse `mojarse.json`.
- Pendiente de hacer (2026-12-11): que el Demo 2 aguante solo los días pedidos a la vez (hoy los pone en fila `gwd`), y borrar en `mimir` los restos del sitio estático.
- Recibido: [[v-0004-la-simulacion-sirve-el-motor-de-vista|v-0004 — La simulación sirve el motor de vista]] (de `visual`) — 2026-12-09, `590893e`, revisado sin arreglos, en `main` desde el merge `2739f1a`.
- Recibidos: [[m-0010-por-que-julio-a-septiembre-salen-secos|m-0010]] cerrado por `master` el 2026-12-08: se escogió ×1.2 (sin tormentas tropicales).
- Enviados: [[c-0001-reglas-de-chief-of-staff|c-0001 — Las reglas de chief-of-staff en CLAUDE.md]] — a `master`, cerrado el 2026-11-29: la sección ya está en `CLAUDE.md`.

## Construido

- [[demo-01-simulacion|La simulación del Demo 1]] — 2026-12-08, commit `b164f4a`; revisado por otro agente, arreglado en `63f3928` y en `main` desde el merge `d6bba2f`. Tiempo, clima y mojarse en Go, como servidor; lo medido al lado de lo simulado en 200 años; la misma huella en arm64 y amd64; cuatro cosas por decidir.
- [[demo-02-simulacion|La simulación del Demo 2]] — 2026-12-09, merge `ddc15e4`: `demos/demo-02/sim/`, usa el clima del Demo 1 por `replace` (provisional, lo decide `arquitecto`); calor de las cosas y notar y reaccionar; servidor en el puerto 8127 (8124 Demo 1, 8125 lector, 8126 vista del Demo 2).
- [[lector-del-vault|El lector del vault]] — 2026-12-09, merge `f97f550`: servidor de solo lectura en `herramientas/lector/`, puerto 8125, solo 127.0.0.1 y Tailscale; LaunchAgent `com.kengru.gwd-lector`. Dirección de una nota: `http://rambo-studio.taila7c6cd.ts.net:8125/n/<ruta-sin-.md>`.

## Agentes

- 2026-11-29: lanzados para m-0002, en Opus y en la carpeta principal (solo archivos nuevos): `estaciones` (t6b, observaciones por hora de NOAA), `satelite` (t6c, GPM IMERG y GHCN diario), `literatura` (t6d, estudios y ONAMET). Informes en `vault/construccion/investigacion/m-0002/`; datos en `vault/recursos/clima-santo-domingo/`. Los tres terminaron y se cerraron el mismo día. Después, `sintesis` (t6g) juntó los informes en la nota de fuentes; también cerrado.
- Tropiezos del 2026-11-29: `satelite` necesitó una cuenta de NASA Earthdata (Kendry la creó; credenciales en `~/.netrc`), se detuvo por el límite de uso de 5 horas y siguió solo, y la descarga de IMERG 2024 se trancó en el servidor de NASA, así que la cortó. No hizo falta retro: ninguno de los tres cambia cómo se lanzan los agentes.

- 2026-12-07: los agentes del 2026-11-29 eran hijos de `hc` en Herdr; desde C-0002 se lanzan con la herramienta Agent.
- 2026-12-08: `animos` (subagente en Opus, carpeta principal, solo archivos nuevos) para m-0003; terminó en una corrida. Encontró que la definición de partida no servía, como avisaba el encargo, y propuso otra. Sin retro. Su script necesita pandas, que el Python del sistema no trae: usó un venv temporal.
- 2026-12-08: `nubes` (subagente en Opus, carpeta principal) para m-0004; terminó en una corrida y reusó la lógica de `animos.py`. Sin retro.
- 2026-12-08: `sim` (m-0005) y `bench` (m-0006) lanzados en paralelo, cada uno en su worktree. `cercanias` (m-0007, carpeta principal) terminó en una corrida; tuvo que volver a bajar METAR crudos de IEM porque el parser de m-0002 descarta el rumbo de VC. Sin retro.
- 2026-12-08, tropiezo con `bench` (m-0006): entregó dos veces sin terminar, porque dejaba mediciones en segundo plano y su turno se cerraba. Se arregló pidiéndole que esperara en primer plano. Lección para los briefs: "no termines tu turno con trabajo en segundo plano; espera en primer plano o con Monitor". Su código de experimento entró sin revisión de `code-review` (no va a ningún demo); `chief-of-staff` comprobó que el checksum de Go y Rust coincide.
- 2026-12-08: la revisión de `sim` (m-0005) la hizo un agente aparte: no encontró nada que bloquee el merge y pidió cinco arreglos (CSRF en `/orden`, el candado de D-0018, valores de `lluvia_cerca` fuera del contrato, números en el código, servidor sin pruebas). Se le devolvieron a `sim`, que los arregló en `63f3928`. `chief-of-staff` corrió `go vet` y `go test`, comprobó que el binario rechaza `0.0.0.0` e hizo el merge (`d6bba2f`).
- 2026-12-08: `ajustes` (m-0009, worktree) terminó en una corrida; la revisión encontró dos pruebas frágiles (pasaban solo con la semilla de hoy) y se arreglaron. Lección: una prueba estadística se prueba con varios tramos de años antes de darla por buena.
- 2026-12-08: el 2026-12-08 `master` cerró m-0005 y m-0006 y confirmó Go (D-0023).
- 2026-12-08: `julio-sep` (m-0010, carpeta principal) terminó en una corrida; bajó celdas de IMERG con la cuenta de Earthdata de `~/.netrc` y los SYNOP crudos de la ciudad. Sin retro.

## Pendiente de hacer

- 2026-12-09, de [[a-0003-lo-que-no-cupo-limpio-en-la-mudanza|A-0003]]: la próxima vez que se toque ese código, (1) ~~el comentario de `motor/lugar`~~ hecho en m-0020 y (2) pasar a un mundo de prueba del motor las pruebas de forma que usan Santo Domingo (arrastre, rayos, mojarse con el lugar).

- (Hecho el 2026-12-08 con m-0011, commit `0d50078`.) 2026-12-08, de `master` al cerrar m-0009: la comprobación del reparto por mes pasa a 4 puntos (6 en junio y diciembre). Se ajusta `TestRegla1RepartoPorMes` la próxima vez que se toque la simulación.

## Pendiente de proponer

- 2026-12-09: desde [[d-0029-una-pestana-para-la-arquitectura|D-0029]] cómo se organiza el código (cómo comparten código los demos, repositorios) lo decide `arquitecto` (panel `block:01a25ca3-7c4a-7ae8-adb5-492e840166f1`), con encargos `a-NNNN`. Lo que m-0017 haga para compartir el clima con el Demo 2 es provisional y va descrito para que `arquitecto` decida.

- (Atendido el 2026-12-08: D-0023 decidió Go como servidor; el transporte se resuelve en m-0005.) 2026-11-29, de `master` ([[d-0015-el-demo-1-se-ve-en-una-pagina-web|D-0015]]): la vista del Demo 1 es una página web con Three.js. Le toca a `chief-of-staff` proponer dónde corre la simulación, en qué se escribe y cómo viajan los datos y las órdenes del taller (`pausar`, `seguir`, `ritmo`, `ir_a`) del [[demo-01-contrato|contrato]]. Espera al encargo de construir, que llega cuando estén las reglas del clima.
