# Objetos que corren o muestran un mundo digital vivo: cómo se presentan (a 2026-12)

Notas de investigación hechas el 2026-12-11 por un subagente de investigación. Las citas van en su idioma original. Algunas vienen de resúmenes de búsqueda o de páginas extraídas con una herramienta automática; se marcan cuando no hubo lectura directa de la fuente primaria. Medium bloqueó la lectura automática (403), así que los textos de Jake Levine (Electric Objects) y el ensayo original de Bryan Boyer no se leyeron directamente.

## 1. Marcos y pantallas de arte digital: cómo se describen y cuáles corren código en vivo

### Takeaway
Casi todos los marcos se venden como "arte" o "colección", no como pantalla. Solo Layer dice en su material que el arte corre como código en tiempo real ("a computer you hang on your wall"); la frontera "corre, no se reproduce" se explica por el hardware (GPU) y por la idea de que algunas obras "never repeat". Infinite Objects hace lo contrario: un solo video en bucle, y lo dice abiertamente.

### Cited Findings
- **Layer**: titular de su portada: "Living Digital Art, Curated for Life". Llama a su aparato "museum-grade canvas that precisely renders art in real time"; dice que el arte está "alive in our spaces". Reserva de $99 y una "Founder Edition Canvas" para un grupo limitado de 125 personas — [layer.com](https://layer.com) (extracción automática, 2026-12-11)
- **Layer** según Wallpaper (30 oct 2025): "The aluminium frame conceals a dedicated GPU that enables the canvas to run real-time code-based art"; lo describe como "a computer you hang on your wall"; "Some run through cycles, others never repeat"; el diseñador Will Howe: "The clarity is on another level compared to video", "there's no compression or artefacts". Casey Reas, citado: "I've waited all my career for this…". Modelo de suscripción — [Wallpaper](https://www.wallpaper.com/tech/layer-generative-art-display)
- **Layer, documentación técnica**: las obras generativas se entregan como HTML/CSS/JS empaquetado; hay un parámetro `HASH`: "A generated string useful as a seed for deterministic randomness"; "The platform produces a new value per variation" — [docs.layer.com](https://docs.layer.com/generative/technical-specifications)
- **Infinite Objects**: se define como "Video Print": "a permanently treated display for showing a single piece of video content, looping infinitely"; sin apps ni configuración. Ediciones numeradas ("Edition of 10", "Edition of 30", "Edition of 100") y algunas 1/1. Aviso en su portada (invierno 2025): sin existencias de unidades de acrílico por aranceles y cadena de suministro — [infiniteobjects.com](https://infiniteobjects.com/products/the-horse-in-motion), [colección](https://infiniteobjects.com/collections/editioned-art) (vía resumen de búsqueda)
- **Netgear Meural**: se presenta como forma de mostrar "classic and contemporary paintings and photography from the dynamic Meural Art Library", con membresía a una biblioteca "expertly curated" de más de 30.000 obras — [netgear.com](https://www.netgear.com/ae/home/meural-digital-frame/) (vía resumen de búsqueda)
- **Meural, estado dudoso**: ChannelNews reporta que Netgear mató el Meural de 21" diciendo que tenía "A small target market and does not fit well" con el resto de su catálogo — [ChannelNews](https://www.channelnews.com.au/exclusivenetgear-kills-off-meural-canvas/). En contra, un moderador de Netgear escribió en nov 2025 que el Canvas "has not been discontinued" — [foro Netgear](https://community.netgear.com/discussions/en-home-networking-meural-canvas/is-canvas-end-of-life/2394340). Foros de 2026 dicen que ya no se consigue nuevo. Conflicto sin resolver.
- **Samsung The Frame**: la idea central es "TV when it's on, art when it's off"; en Art Mode, apagada, muestra obras del Art Store (suscripción; hay un "Art Store Streams" gratis) — [Samsung US Art Store](https://www.samsung.com/us/televisions-home-theater/tvs/the-frame/digital-art-store/), [Art Mode](https://www.samsung.com/us/televisions-home-theater/tvs/the-frame/art-mode/) (vía resumen de búsqueda)
- **FRAMED\***: CreativeApplications lo describe como "Canvas for the art of our generation", una plataforma y comunidad para arte digital en desarrollo por más de cuatro años; no se confirmó si corre código en vivo — [CreativeApplications](https://www.creativeapplications.net/people/framed/)

### Inferences
- La palabra que usan los que corren código es "real time" / "renders", y lo apoyan con un dato físico (GPU, "no compression"). Para GWD, decir "corre, no es un video" se sostiene mejor con un hecho verificable que con un adjetivo.
- "Living" ya está tomado como palabra de marketing (Layer). Usarla en GWD lo pone en el mismo saco comercial.

### Gaps
- No se leyeron las páginas propias de Blackdove, Muse Frame, FRAMED\* (sitio propio) ni dispositivos de Tezos/Art Blocks. Sin datos.
- No se confirmó si FRAMED\* corre generativo en vivo.

## 2. Pantallas lentas y ambientales

### Takeaway
Los autores defienden la lentitud como otra forma de mirar: no se "ve", se nota de reojo. Boyer: "noticed, glanced at, or even inspected, but not watched".

### Cited Findings
- **Very Slow Movie Player** (Bryan Boyer, 2018; Raspberry Pi + e-paper, ~24 cuadros por hora): "It can be noticed, glanced at, or even _inspected_, but not watched."; "It is impossible to 'watch' in a traditional way because it's too slow."; "Slowing things down to an extreme measure creates room for appreciation of the object…"; "A Very Slow Movie Player (VSMP) doesn't tell you the time; it helps you see yourself against the smear of time." — [TechCrunch, 2018-12-28](https://techcrunch.com/2018/12/28/the-very-slow-movie-player-shows-a-film-over-an-entire-year/)
- Boyer llama a su meta "Slow Seeing" (según resumen de búsqueda, no confirmado en TechCrunch) — [Hackaday](https://hackaday.com/2018/12/30/the-very-slow-movie-player-does-it-with-e-ink)
- El proyecto se volvió una familia de clones abiertos: SlowMovie de Tom Whitwell y la guía de Adafruit — [GitHub SlowMovie](https://github.com/TomWhitwell/SlowMovie), [Adafruit](https://cdn-learn.adafruit.com/downloads/pdf/eink-slow-movie-player.pdf)
- **Poem/1** (Matt Webb, Kickstarter 2024): reloj e-ink que compone "a unique rhyming couplet for every minute of every day". El prototipo empezó en Raspberry Pi: "I put these AI poems on an e-ink screen I had on my bookshelves and just couldn't stop laughing." Webb pensó al principio que cada reloj escribiría su propio poema, pero por costo los poemas se componen de forma central y se distribuyen. Financiado; Kicktraq lista 844 patrocinadores. Prensa: "it'll sometimes make things up — the time included" — [T3](https://www.t3.com/news/this-clock-tells-the-time-by-displaying-a-new-poem-every-minute), [Kicktraq](https://www.kicktraq.com/projects/genmon/poem-1-the-ai-poetry-clock/), [Futurism](https://futurism.com/the-byte/ai-clock-sometimes-hallucinates) (vía resúmenes de búsqueda)

### Inferences
- Poem/1 es un caso útil: la promesa de "cada aparato hace lo suyo" cedió ante el costo, y la contenido acabó centralizado. Un mundo que corre dentro del marco evita esa dependencia, pero hay que decir dónde corre de verdad.

### Gaps
- No se investigaron Daylight Computer ni pantallas e-ink de clima o paisaje.
- No se confirmó si Poem/1 se entregó ni su estado en 2026.

## 3. Mundos en una caja

### Takeaway
El caso más parecido a GWD es Microcontrôland: un país ficticio en siete placas ESP32-S3, que se presenta como proyecto de familia, artístico y satírico, sin venta. Los proyectos DIY de vida artificial en Raspberry Pi existen, pero en LED; no se encontró un "ecosistema en un marco" e-ink.

### Cited Findings
- **Microcontrôland**: "un pays fictif animé par 7 cartes ESP32-S3 dans un garage normand"; "un projet familial de loisir, artistique et satirique". Los 120 ciudadanos son redes neuronales pequeñas, no modelos de lenguaje; el periódico de la tarde usa frases escritas de antemano y las placas escogen cuáles imprimir. ~6,4 W. El único gesto del visitante es "Poser une question à l'Ambassadeur" — [microcontroland.org](https://microcontroland.org) (extracción automática, 2026-12-11)
- Según un resumen secundario: siete regiones, una por chip; cada tarde lee tasas reales del BCE y la economía reacciona; la política "emerge" (democracia, golpe, revolución) del aprendizaje; a las 8 pm el país escribe su periódico bilingüe. En Hacker News el 2026-11-27 (13 puntos) — [zeli.app](https://zeli.app/story/50669613.md) (fuente secundaria)
- **Artificial Life de 314reactor** (Raspberry Pi): en una matriz LED 8x8 "a grid of lifeforms would breed and fight each other"; luego 16x16 — [Hackster](https://www.hackster.io/314reactor/artificial-life-project-b96bba), [HD](https://www.hackster.io/314reactor/artificial-life-hd-50ec45)
- **LifeBox** (MagPi 35): Pi + panel LED + simulación — [MagPi](https://magpi.raspberrypi.com/articles/lifebox-community-project)
- Gato virtual e-ink en Pi Zero 2 W: "walks, sleeps, wakes up, and even reacts with random behaviors" — [dev.to](https://dev.to/pirmax/build-a-minimalist-virtual-cat-on-a-raspberry-pi-zero-with-an-e-ink-display-4mip)
- **Tamagotchi Uni** (Bandai): "unique, united, and universal"; criar un UniTama "one-of-a-kind… inside and out" — [Toy Insider](https://thetoyinsider.com/tamagotchi-uni-launch/) (vía resumen; no se leyó la página oficial)

### Inferences
- Microcontrôland muestra un tono que encaja con GWD: hecho a mano, sin promesa de producto, con la arquitectura dicha con exactitud (cuántas placas, qué son los ciudadanos, qué es pregrabado). Esa precisión sobre "qué es simulado y qué no" es lo que da credibilidad.

### Gaps
- No se investigaron Tidbyt, Divoom, acuarios u hormigueros digitales ni Little Printer.

## 4. Unicidad de cada unidad

### Takeaway
En el arte generativo la unicidad se explica con una semilla (hash) por pieza: misma semilla, misma obra. No se encontró hardware que se presente con "su propia historia" por unidad, salvo los 1/1 de Infinite Objects (que es un video).

### Cited Findings
- Art Blocks: la cadena genera un hash único de 32 bytes por cada acuñación, que se le pasa al script como `tokenData.hash`; el mismo hash produce siempre la misma salida — [Art Blocks Protocol Overview](https://docs.artblocks.io/protocol/overview/) (vía resumen)
- OpenSea sobre Art Blocks: cada semilla debe producir una salida "verifiably unique" e idéntica cada vez que se genera con la misma semilla — [OpenSea](https://opensea.io/blog/articles/art-blocks) (vía resumen)
- No se encontró la frase literal "each output is unique" en una fuente primaria de Art Blocks.
- Layer usa el mismo mecanismo (`HASH` "for deterministic randomness") — [docs.layer.com](https://docs.layer.com/generative/technical-specifications)
- Infinite Objects: ediciones numeradas y "Edition 1/1" — [OpenSea](https://opensea.io/assets/ethereum/0x495f947276749ce646f68ac8c248420045cb7b5e/64706920466196283616236273339252323470652491266420524603335724196829289512961)

### Inferences
- La unicidad de Art Blocks es la de una imagen fija: la semilla determina la obra entera. En un mundo que corre, la semilla solo fija el comienzo; lo que lo hace único es la historia que acumula (inferencia propia). Es una diferencia que vale decir con claridad, porque el lector ya conoce la versión "semilla = obra".

### Gaps
- No se encontró ningún objeto que diga "cada unidad tiene su propia historia" como argumento de venta.

## 5. Cómo hablan de su estado y qué pasó con los que fallaron

### Takeaway
Electric Objects (EO1) cerró su negocio de hardware en 2017 tras cuatro años y vendió la app a GIPHY; su fundador escribió un post-mortem en varias partes centrado en el costo de crecer y en la presión del financiamiento. Meural está en limbo. Infinite Objects reporta falta de existencias por aranceles.

### Cited Findings
- Electric Objects: "after four years, we have decided to shut down the Electric Objects hardware business"; "the Electric Objects App has been acquired by GIPHY" — [Medium, "A New Chapter for Electric Objects"](https://medium.com/the-frontier/a-new-chapter-for-electric-objects-75e63e1c0ec6) (citado vía resumen de búsqueda; Medium bloqueó la lectura directa). La cobertura de la época la fecha el 27 de junio de 2017.
- El producto se describía como "a framed painting that wasn't a painting at all", una pantalla que muestra arte digital — [Adafruit, 2018](https://www.adafruitdaily.com/2018/04/23/looking-back-at-electric-objects-a-postmortem-of-a-hardware-startup-makerbusiness/)
- Post-mortem de Jake Levine, "Lessons from Electric Objects": partes "The Costs of Growth", "Startup Dogma", "The Gods of Belief", "The Hardware Fundraising Trap", "Doing the Job" (otra entrega dice ser la última de seis). Citas: "the more profit you have, the less belief you need"; asegurarse de "having enough capital to hire your team" — [Medium](https://medium.com/p/e161f0450f8f), [The Hardware Fundraising Trap](https://medium.com/the-frontier/the-hardware-fundraising-trap-999dac5292ca), [Adafruit](https://www.adafruitdaily.com/2018/04/23/looking-back-at-electric-objects-a-postmortem-of-a-hardware-startup-makerbusiness/)
- Meural: ver el conflicto en la sección 1 ("A small target market and does not fit well").
- Layer habla de su estado con reserva de $99 y una edición fundadora de 125 — [layer.com](https://layer.com)
- Microcontrôland: "projet familial de loisir", sin venta — [microcontroland.org](https://microcontroland.org)

### Inferences
- El patrón de los que fallaron es el mismo: el hardware se sostenía por suscripción o biblioteca de contenido, y cuando se acabó el dinero el aparato perdió su razón de ser. Un objeto cuyo mundo corre dentro, sin depender de un servidor, no tiene ese riesgo; vale decirlo si se diseña así.
- Para hablar de una dirección sin prometer producto, Microcontrôland es el mejor modelo encontrado: dice qué es, cómo está hecho y que es un pasatiempo, sin lista de espera.

### Gaps
- No se leyó el texto completo del post-mortem de Levine (Medium bloqueado).
- No se encontraron ejemplos de "prototype / not for sale" en otros proyectos de arte en hardware.

## 6. Tacto que solo revela información

### Takeaway
No se encontraron ejemplos documentados de un objeto de arte donde tocar solo muestra detalles sin cambiar la obra.

### Cited Findings
- Microcontrôland es lo más cercano: el visitante puede preguntar al "Ambassadeur", pero no cambia el país — [microcontroland.org](https://microcontroland.org)
- Very Slow Movie Player: no interactivo, pero se puede "inspected" — [TechCrunch](https://techcrunch.com/2018/12/28/the-very-slow-movie-player-shows-a-film-over-an-entire-year/)

### Inferences
- El "inspected, but not watched" de Boyer es buena compañía para la regla de GWD (acercarse, nunca intervenir).

### Gaps
- No se buscaron etiquetas de museo táctiles ni acuarios digitales con información al tocar. Queda por investigar.
