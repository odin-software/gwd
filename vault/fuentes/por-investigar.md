---
tipo: lista
fecha: 2026-11-29
---

# Por investigar

Lo que queremos leer o estudiar. Cuando algo se estudia, sale de esta lista y gana su propia nota en `fuentes/`.

## Pedido por Kendry

- **Sistemas y game design en general.** Kendry: hay "muy buenos documentos, artículos, libros" que podrían ayudar. Falta armar la lista.
- **Segunda pasada de [[dwarf-fortress|Dwarf Fortress]] y [[simcity|SimCity]].** La primera cubrió lo que sus autores han contado. Falta lo de abajo.

## Para el primer demo

- **ONAMET directamente.** Los días con lluvia y la humedad se tomaron de Wikipedia, que los atribuye a ONAMET.
- **La temporada de huracanes.** Claude recuerda que va de junio a noviembre; sin verificar.

### Lo que dejó sin verificar la investigación del clima

De [[un-dia-de-clima-en-santo-domingo|Un día de clima en Santo Domingo]], 2026-11-29:

- Cuánto más alto es el pico de lluvia en un punto que el que da el satélite para un cuadro de 10 km, en el Caribe. De esto depende el "10 a 30 mm/h" de un aguacero fuerte, que es una lectura del agente.
- Con qué tabla juzga el observador de Las Américas la lluvia "fuerte": la de EE. UU. (7.6 mm/h) o la de la OMM (10 mm/h).
- Con qué umbral cuenta ONAMET un "día con lluvia".
- Que los chubascos de la época seca sean de nubes bajas y por eso el satélite los pierda.
- Hacia dónde y a qué velocidad se mueven las tormentas sobre Santo Domingo.
- Cuántos días dura un frente frío en la ciudad, y si trae lluvia o solo nubes.
- Cuánto más flojo y distinto es el viento entre edificios.
- Cuánto tarda en secarse una azotea o una calle.
- Cuántos días al año se ven nítidas las montañas.
- Si noviembre llueve más desde 1991 por el clima o por la estación.

## Lo que la primera pasada dejó abierto

- **[[inisherin|Inisherin]]: cómo decide una persona**, y cada sistema por dentro.

- **[[metro-y-ocity|Metro y Ocity]]**: leer la especificación de Ocity y correr alguno para guardar capturas. El relato de Kendry ya está en la nota.

- **Dwarf Fortress: cómo vive el mundo que nadie mira.** El juego simula siglos de historia antes de que el jugador entre. Falta saber qué sigue simulando fuera de la fortaleza mientras se juega. Toca la idea 3 de [[las-tres-ideas|Las tres ideas]].
- **Dwarf Fortress: cómo decide un enano.** Necesidades, pensamientos, personalidad, memoria. No se estudió.
- **Dwarf Fortress: si los insectos son *vermin*** y cómo trata las colonias. Claude lo recuerda así; no se verificó.
- **SimCity 2013: cómo le fue al motor en la práctica.** Claude recuerda críticas fuertes a cómo se comportaban los habitantes cuando el juego salió. No se buscó ninguna fuente; queda sin verificar.
- **El código del SimCity original.** Según Wikipedia, se publicó en 2008 con el nombre Micropolis. Se puede leer.
- **El libro de Chaim Gingold, *Building SimCity*** (MIT Press, 2024). Historia de SimCity y de cómo se hizo.
- **El video de la charla de Librande de 2013**, en GDC Vault: https://gdcvault.com/play/1017708/Simulating-a-City-One-Page

## Sugerido por Claude

- **Una crítica de ECS.** Las fuentes leídas en [[ecs|ECS]] son todas de gente que lo promueve. Claude recuerda una charla de Bob Nystrom que lo cuestiona; sin verificar.
- **El artículo de Sander Mertens sobre construir juegos con relaciones** entre entidades: https://ajmmertens.medium.com/building-games-in-ecs-with-entity-relationships-657275ba2c6c

- **Simulaciones hechas como arte, no como juego.** Las referencias estudiadas son juegos, y GWD no lo es. Claude recuerda al artista Ian Cheng, que hace lo que él llama simulaciones en vivo para museos; sin verificar. Vale buscar quién más ha hecho mundos para mirar.

- **The Sims.** Las láminas de GlassBox citan como lección "el poder de poner la lógica en los objetos (The Sims)". Es un juego de individuos con necesidades, como Inisherin, y viene de la misma casa.

## Citado por Claude de memoria, sin verificar

- **Cómo funciona una colonia de hormigas**: cómo deciden, cómo se reparten el trabajo, qué sabe una hormiga sola. Para [[simular-la-colonia-o-cada-hormiga|¿simular la colonia o cada hormiga?]]
- **Cómo se mueve una bandada de aves.**
- **Qué reconoce y recuerda un caballo o un perro.** Para la tabla de [[ser|Ser]].
- **Go frente a Rust con redes más grandes y en x86.** El encargo m-0006 midió una red de 8-16-2 en ARM ([[go-contra-rust|informe]]); lo demás sigue sin medir. Para cuando toque transporte.
- **Cuánto tardan en secarse la azotea de día, con el cielo cargado y de noche.** Números de Claude en [[demo-01-reglas-de-mojarse|Las reglas de mojarse]].
- **La brisa antes del aguacero** (15 minutos antes, el doble del viento de su hora) y **cuánto varía la temperatura de un día a otro** (±1 °C). Números de Claude en [[demo-01-reglas-del-clima|Las reglas del clima]].

- **Cuánto se ve a través de la lluvia según los mm/h** (de `visual`, 2026-12-08). La vista usa unos 10 km con 1 mm/h, unos 2 km con 10 y menos de 1 km con 30 (`demos/demo-01/vista/cortina.js`).
- **De qué tamaño es un aguacero visto desde lejos, y a qué altura está la base de su nube** en Santo Domingo (de `visual`, 2026-12-08). La vista usa 2.2 km de radio y la base de la capa de cúmulos.
- **Hasta dónde se ve llover desde una azotea** (30 km) y que los aguaceros a la vista crecen con el terreno que se ve (por 3.5). Números de Claude en [[demo-01-reglas-del-clima|Las reglas del clima]].
- **Hacia dónde se mueven los aguaceros en Santo Domingo.** Ningún parte lo dice; se usa una pista de Puerto Rico.
- **Que varios lagartos comparten una misma grieta.** De memoria de Claude, 2026-12-09; con eso se recomendó que en la grieta del Demo 2 quepan dos.
- **Si la simulación y la vista de un demo caben en una máquina chica** (una Raspberry Pi o parecida) dentro de un marco con pantalla táctil. Para el terrario de [[ecosistema|El ecosistema de GWD]], 2026-12-09.
- **Microcontrôland, a fondo:** cómo están hechas las redes de sus habitantes y cómo se genera su periódico. Primera pasada en [[microcontroland|Microcontrôland]].
- **Los números de notar y reaccionar que no están medidos** (a cuánto deja el sol cada lagarto y a cuánto vuelve, el máximo del espinoso, el ritmo de sus cuerpos, desde cuándo pueden desplegar). De Claude, en [[demo-02-reglas-de-notar-y-reaccionar|Las reglas de notar y reaccionar]], 2026-12-09.
- **Los números para empezar del calor de las cosas** (cuánto sol deja pasar un cielo cubierto, desde qué altura calienta de lleno, el ritmo de una piedra, de una grieta, y cuánto enfría la lluvia). De Claude, en [[demo-02-reglas-del-calor-de-las-cosas|Las reglas del calor de las cosas]], 2026-12-08.

## Ya estudiado

- [[que-decir-en-gwd-systems|Qué decir en gwd.systems]] — cómo se presentan los mundos que corren solos, la simulación como arte y los objetos que corren un mundo, y cómo contar una visión sin prometer de más; 2026-12-11.
- [[microcontroland|Microcontrôland]] — primera pasada, solo del sitio, 2026-12-09.
- [[el-desierto-de-sonora|El desierto de Sonora]] — el lugar, el clima y los seres de la piedra; encargo m-0012, hecho por `chief-of-staff`, 2026-12-08. Confirma lo que Claude dijo de memoria del lagarto, de las estaciones y de las tormentas de verano.
- [[one-page-designs-stone-librande|One-Page Designs (Stone Librande)]] — 2026-11-29.
- [[dwarf-fortress|Dwarf Fortress]] — primera pasada, 2026-11-29.
- [[simcity|SimCity]] — primera pasada, 2026-11-29.
- [[metro-y-ocity|Metro y Ocity]] — primera pasada, 2026-11-29.
- [[ecs|ECS]] — primera pasada, 2026-11-29.
- [[inisherin|Inisherin]] — primera pasada, solo cómo se hablan sus piezas, 2026-11-29.
- [[clima-de-santo-domingo|El clima de Santo Domingo]] — promedios mensuales, 2026-11-29.
- [[un-dia-de-clima-en-santo-domingo|Un día de clima en Santo Domingo]] — encargo m-0002, hecho por `chief-of-staff`, 2026-11-29.

## De `visual`, 2026-12-09 (los lagartos del Demo 2)

- El texto de Berry (1974) sobre el chuckwalla: cuánto dura el cabeceo y cada cuánto lo hace.
- Los datos del despliegue de *Sceloporus magister*: cuánto dura una tanda de "lagartijas" y cada cuánto la hace (Carpenter, años 60, sin verificar).
- Un video libre de las lagartijas del espinoso o del cabeceo del chuckwalla.
- Cuántos pasos por segundo dan estas dos especies al caminar.

## De `master`, 2026-12-11 (el Demo 3, comer)

- Que un animal de sangre fría gasta más energía mientras más caliente tiene el cuerpo, y cuánto más. Dicho de memoria por Claude al proponer la energía como dato; sin verificar.

## Lo que dejó sin verificar el m-0026 (la sabana de Darwin), 2026-12-11

De [[la-sabana-de-darwin|La sabana de Darwin]]. Lo de la sangre fría que estaba arriba quedó confirmado ahí (Gillooly y otros 2001): el gasto se multiplica por algo más de 2 por cada 10 °C de cuerpo.

- **Cuándo terminan las lluvias del norte de Australia:** la regla de 50 mm contados hacia atrás es de Claude; leer el trabajo de la BoM y el CSIRO sobre el final de las lluvias (*Climate Services*, 2023–2024), y cuántas temporadas tienen un falso comienzo (se dice que de 30 a 50 %).
- **El promedio del monzón en Darwin (29 de diciembre) y los ciclones por temporada** en aguas del Territorio (2 a 3): leídos solo por el buscador.
- **Cuánto cambia la lluvia entre el aeropuerto de Darwin y Fogg Dam**, a unos 45 km.
- **La proteína del sorgo anual y del arroz silvestre** a lo largo del año, y una medición de cuánto rebrota un pasto nativo del Top End por día.
- **Cuántos días aguanta sin comer** un ualabí ágil o un ganso urraca.
- **Qué pasa cuando un ualabí y un ganso quieren la misma mata**, y si el búfalo desplaza al ualabí del verde.
- **Si los ualabíes se juntan en el aeropuerto de Darwin en la seca** (el plan de fauna del aeropuerto).
- **El gasto del ualabí ágil medido en él** (en el campo, con calor húmedo y al saltar), y no en canguros del árido.
- **Cuánto gasta el ganso urraca** quieto, andando y con calor, y cuánto aprovecha del pasto y de los bulbos.

## Lo que dejó sin verificar el m-0029 (el cielo de noche en Santo Domingo), 2026-12-12

De [[el-cielo-de-noche-en-santo-domingo|El cielo de noche en Santo Domingo]].

- **Cuánto brilla de verdad el cielo de Santo Domingo:** el atlas solo dice "más brillante que 17,80 mag/arcsec²"; Claude usó 17,3, con 16,5 como peor caso. Pide una medición con un *Sky Quality Meter* en una azotea, de noche clara y sin luna.
- **Qué parte de las lámparas de la ciudad es LED, y de qué color**, y si el cielo se oscurece después de la medianoche o con los apagones.
- **El color del cielo de ciudad visto a ojo**, más allá de "gris claro o naranja" de la escala de Bortle.
- **La extinción del aire en la costa del Caribe** (Claude usó 0,25 magnitudes por masa de aire).
- **Que se vean unas 100 estrellas** desde una azotea de Santo Domingo: contarlas a ojo una noche clara.
- **El brillo de Sirio (−1,46) y lo más que se aleja Mercurio del sol (unos 28°)**: de memoria.
- **Cuántos de los 155 satélites más brillantes de CelesTrak llegan a magnitud 3,5**, con las magnitudes estándar de McCants; y cuántos Starlink se ven a ojo por hora desde un sitio oscuro.
- **El brillo de Tiangong**, y las cifras de la Estación Espacial (de −0,9 a −3,9 y de 2 a 4 minutos), que salen de divulgación.
- **El brillo de los Starlink V2 Mini en órbita (7,06)**, leído en prensa y no en el trabajo de Mallama.
- **Que CelesTrak bloquee las descargas repetidas desde el 26 de marzo de 2026**, leído en una guía de terceros.
- **Que la noche natural sin luna dé unos 0,8 mililux** con las estrellas, y que una calle con faroles dé de 10 a 20 lux.
- **Que la cúpula de luz de Darwin se vea desde Fogg Dam.**
- La hora de Darwin: nueve horas y media delante de la hora universal, sin cambio en el año. Dicho de memoria en el contrato del Demo 3.
- Que calcular el calor del cuerpo como el de una cosa sirva para un animal de sangre caliente (contrato del Demo 3).
- Que Astra 6.3, en Codex, sea mejor que Opus para el trabajo visual. Lo trae Kendry ("entiendo"); la prueba de D-0047 es la verificación.
- Cuántos bulbos de juncia (*Eleocharis dulcis*) hay por m² en el barro de la llanura, y cuánta energía dan. El barro del Demo 3 usa de 0,58 a 0,75 kg por m², sacado de lo que necesitan dos gansos, no de una medida (D-0051).
- Que el ganso solo alcance los bulbos cuando la llanura se seca, y no mientras está inundada. De memoria de Claude; sostiene D-0052.
