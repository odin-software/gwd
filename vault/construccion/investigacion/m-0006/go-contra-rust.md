---
tipo: investigacion
encargo: m-0006
fecha: 2026-12-08
trajo: agente hijo de chief-of-staff (Claude Opus)
sesion: chief-of-staff
estado: terminado
---

# m-0006 — Go contra Rust, medido

Responde el [[m-0006-go-contra-rust-medido|encargo m-0006]]: la misma prueba de carga escrita en Go y en Rust, para ver con números dónde queda Go frente a Rust ([[d-0023-la-simulacion-se-escribe-en-go|D-0023]]). Solo hechos; la decisión de lenguaje es de Kendry con `master`.

Código, scripts y resultados crudos: `vault/recursos/go-contra-rust/` (`go/`, `rust/`, `resultados/`). Todo se vuelve a sacar desde esa carpeta con `./medir.sh 5`, `./compilar.sh 5`, `./docker.sh 3` y `python3 -I resumir.py`.

## La prueba

- **Mapa:** un cuadrado que da la vuelta por los bordes (toro). La densidad es fija: 100 m² por vehículo, así que el mapa crece con el número de vehículos. Cada vehículo ve lo que tiene a 15 m o menos (unos 7 vecinos de media).
- **Búsqueda de vecinos:** rejilla uniforme de celdas de al menos 15 m, rehecha en cada paso con un ordenamiento por conteo. Al rehacerla se copian posición y velocidad en el orden de las celdas, para que la búsqueda lea memoria seguida. Cada vehículo mira sus 9 celdas.
- **Red de cada vehículo:** 8 sensores → 16 neuronas escondidas → 2 salidas (girar, acelerar); 178 pesos al azar en [-1, 1), distintos para cada vehículo. Los sensores son: cuántos vecinos hay, dónde está el más cercano, dónde está el centro de los vecinos, hacia dónde van en promedio y la rapidez propia, todo en el marco del vehículo. La activación es x/(1+|x|).
- **Paso:** 1/30 s (30 Hz). "Ritmo real" quiere decir que un paso se calcula en 33,3 ms o menos; a 60 Hz, en 16,7 ms.
- **Datos:** un arreglo por campo (x, y, rumbo, rapidez), en float32, con dos copias del estado: se lee de una y se escribe en la otra.
- **Varios núcleos:** el trabajo se reparte en trozos de 1 024 vehículos. Go usa goroutines que toman trozos de un contador atómico; Rust usa rayon (`par_chunks_mut`), que reparte y roba trabajo solo. En los dos se tomó trabajo por trozos y no un reparto fijo, porque el M2 Max tiene núcleos rápidos y lentos. Rehacer la rejilla va en un solo hilo en los dos.
- **Sin trucos:** ni ensamblador ni SIMD a mano en ninguna de las dos. Rust con el perfil `release` de siempre.

### Dan el mismo resultado, bit a bit

Al final, cada versión saca una suma de control (FNV-1a sobre los bits de todo el estado). **Go y Rust dan la misma suma** en cada tamaño, con 1 o con 12 hilos, y en macOS igual que en Linux (docker). Para lograrlo:

- **Mismo generador:** splitmix64, escrito igual en las dos, y los floats salen de 24 bits exactos.
- **Sin seno, coseno ni tanh:** cada biblioteca matemática puede fallar distinto en el último bit. El giro usa cos a ≈ 1 − a²/2 y sen a ≈ a, y luego se renormaliza con una raíz cuadrada, que es exacta en las dos.
- **Constantes como un solo literal:** Go calcula las expresiones constantes con precisión exacta y Rust no.
- **Go sin fusionar multiplicación y suma (FMA):** la especificación de Go deja que el compilador junte `x*y + z` en una sola instrucción FMA, que redondea una vez en vez de dos. En arm64 lo hace. Rust nunca lo hace solo. Así que en Go cada producto pasa por `mul(a, b) = float32(a*b)`, que obliga a redondear. Con `-tags fma` se deja fusionar: la suma cambia y no sale más rápido (abajo).

## La máquina

| | |
|---|---|
| Máquina | Mac Studio, Apple M2 Max: 12 núcleos (8 de rendimiento y 4 de eficiencia), 32 GB, macOS (Darwin 27.2) |
| Go | 1.24.2 darwin/arm64, `go build -trimpath` (Go no separa debug de release: optimiza siempre) |
| Rust | rustc 1.91.1, cargo 1.91.1, `cargo build --release` con el perfil por defecto (opt-level 3, sin LTO); rayon 1.12 |
| Con poco | docker linux/arm64, `--cpus=1 --memory=1g`, imágenes `golang:1.24.2` y `rust:1.91.1-slim` |

**Ruido.** Mientras se medía, otro agente compilaba y probaba Go en la misma máquina, con carga de 2 a 5. Por eso:

- cada medida se repitió 5 veces, alternando Go y Rust, y se da la mediana con la dispersión (de la mínima a la máxima, en % de la mediana);
- en un núcleo la dispersión es de 3–10 %; con 12 hilos llega a 20–30 %, así que esas cifras son menos firmes;
- los topes de la pregunta 1 se sacaron de un barrido y luego se comprobaron corriendo justo en esos tamaños.

## 1. Cuántos vehículos aguanta al ritmo real

Medido directamente en los tamaños de la tabla (5 repeticiones); el tope es la interpolación entre ellos.

| | Go | Rust | Rust / Go |
|---|---|---|---|
| 1 núcleo, 30 Hz | ≈ 79 000 (80 000 → 33,7 ms) | ≈ 140 000 (140 000 → 33,0 ms) | 1,8× |
| 1 núcleo, 60 Hz | ≈ 41 000 (40 000 → 16,0 ms) | ≈ 71 000 (70 000 → 16,4 ms) | 1,7× |
| 12 núcleos, 30 Hz | ≈ 500 000–540 000 (500 000 → 29,8 ms; 800 000 → 54,9 ms) | ≈ 750 000 (800 000 → 35,7 ms) | ≈ 1,5× |
| 12 núcleos, 60 Hz | ≈ 280 000 (260 000 → 15,5 ms) | ≈ 430 000 (400 000 → 15,5 ms) | ≈ 1,5× |
| Docker, 1 núcleo, 30 Hz | ≈ 85 000 | ≈ 127 000 | 1,5× |

Con 12 núcleos, la ganancia sobre uno es de unas 7×, no de 12×: 4 de los núcleos son lentos y rehacer la rejilla va en un hilo.

## 2. Cuánto más rápido que el ritmo real

Milisegundos por paso (mediana de 5) y, entre paréntesis, cuántas veces el ritmo real a 30 Hz.

| Vehículos | Go, 1 núcleo | Rust, 1 núcleo | Go, 12 núcleos | Rust, 12 núcleos |
|---|---|---|---|---|
| 1 000 | 0,376 ms (89×) | 0,196 ms (170×) | 0,39 ms (85×) | 0,195 ms (171×) |
| 10 000 | 4,00 ms (8,3×) | 2,25 ms (14,8×) | 0,85 ms (39×) | 0,57 ms (59×) |
| 100 000 | 41,9 ms (0,80×) | 23,6 ms (1,41×) | 5,7 ms (5,9×) | 3,5 ms (9,4×) |

| Go tarda más que Rust | 1 núcleo | 12 núcleos |
|---|---|---|
| 1 000 | 1,9× | 2,0× (con tan pocos, repartir no paga en ninguno) |
| 10 000 | 1,8× | 1,5× |
| 100 000 | 1,8× | 1,6× |
| 1 600 000 | 1,6× | 1,4× |

Dispersión con 1 núcleo: 3–8 % en Go y 4–9 % en Rust. Con 12 núcleos: hasta 28 % en Go y hasta 69 % en un caso de Rust (50 000). El barrido completo, de 1 000 a 1 600 000, está en `resultados/velocidad.txt`.

## 3. Cuánta memoria usa

Pico de memoria residente (`/usr/bin/time -l`), 20 pasos.

| Vehículos | Go, 1 hilo | Rust, 1 hilo | Go, 12 hilos | Rust, 12 hilos |
|---|---|---|---|---|
| 1 000 | 5,1 MiB | 2,9 MiB | 5,4 MiB | 3,2 MiB |
| 10 000 | 12,1 MiB | 9,7 MiB | 13,5 MiB | 10,0 MiB |
| 100 000 | 79 MiB | 77 MiB | 81 MiB | 77 MiB |
| 1 000 000 | 750 MiB | 746 MiB | 752 MiB | 747 MiB |

Casi todo son los pesos de las redes: 178 × 4 bytes = 712 bytes por vehículo, de unos 750 en total. Go suma 2–3 MB fijos de su runtime. En docker con 1 GB, **un millón de vehículos cabe en las dos y un millón y medio no** (el contenedor muere por falta de memoria, salida 137).

## 4. Cuánto tarda en compilar

En una copia aparte, mediana de 5, segundos. "De cero", en Go, es con el caché vacío, así que compila también la biblioteca estándar. En Rust es con el `target/` vacío: compila rayon y sus dependencias (la estándar ya viene compilada) y las fuentes de rayon ya estaban bajadas. "Cambio pequeño" es cambiar el valor de una constante y volver a compilar.

| | De cero | Después de un cambio pequeño |
|---|---|---|
| Go (`go build`) | 1,85 s | 0,15 s |
| Rust release (`cargo build --release`) | 2,12 s | 0,39 s |
| Rust debug (`cargo build`) | 1,62 s | 0,20 s |
| Rust solo revisar (`cargo check`) | 1,19 s | 0,09 s |
| Docker, 1 núcleo: Go de cero | 9,6 s | — |
| Docker, 1 núcleo: Rust release de cero | 2,9 s | — |

Con unas 400 líneas por versión, las dos compilan en menos de medio segundo después de un cambio. Esto no dice cómo crece el tiempo con un programa grande. En docker con un núcleo, Go tarda más de cero porque ahí compila toda su biblioteca estándar en un solo núcleo.

## 5. Dónde se va el tiempo en Go, y si la red a mano lo arregla

pprof de Go con 100 000 vehículos, un núcleo, 200 pasos (`resultados/pprof-100k.txt`; con 10 000 sale casi igual):

| Parte | % del tiempo |
|---|---|
| Buscar vecinos y armar los sensores (`sentir`) | 55 % |
| Red (`pensar` 17 % + la activación `suave` 19 %, que es sobre todo la división) | 35 % |
| Mover (`mover`) | 6 % |
| Rehacer la rejilla | 3 % |
| Runtime (planificador, etc.) | < 2 % |

Rust no trae pprof, así que se agregó a las dos un modo `-fases` que hace el paso en pasadas separadas y mide cada una con reloj. Da la misma suma de control. Con 100 000 vehículos, un núcleo, mediana de 5, en ms por paso:

| Fase | Go (red con lazos) | Go (red a mano) | Rust | Go / Rust |
|---|---|---|---|---|
| Rehacer la rejilla | 1,04 | 0,98 | 0,68 | 1,5× |
| Buscar vecinos | 22,95 | 22,26 | 20,18 | 1,1× |
| Red | 14,60 | 10,76 | 1,71 | 8,5× (6,3× a mano) |
| Mover | 1,90 | 1,86 | 0,67 | 2,8× |

- **La distancia está casi entera en la red.** Buscar vecinos, que es lo que más pesa, sale casi igual en las dos.
- **Rust convierte la red en instrucciones vectoriales.** En su ensamblador, las multiplicaciones y sumas de la capa escondida salen como operaciones NEON de 4 a la vez (`fmul.4s`, `fadd.4s`); las divisiones de la activación quedan una a una. Go hace todo de una en una.
- **La red escrita a mano ayuda un poco en Go:** arreglos de tamaño fijo, sin revisión de límites, entradas desenrolladas y la activación en su propio lazo. La red pasa de 14,6 a 10,8 ms (−26 %), y el paso entero de 42,2 a 37,7 ms a 100 000. Rust sigue siendo 6× más rápido en esa fase, y el paso entero sigue 1,6× más lento que el de Rust (23,6–24,1 ms). Una primera versión a mano que activaba y sumaba en el mismo lazo era *más lenta* (18,5 ms): cada suma esperaba su división.
- **Dejar que Go use FMA no ayuda:** 45,4 ms contra 42,2 ms sin FMA a 100 000; con la red a mano, 37,2 contra 37,7. Además rompe la igualdad bit a bit con Rust.

## 6. Lo que costó escribir cada una

Las dos tienen el mismo tamaño: unas 410 líneas en Go (más 100 de la red a mano, la variante FMA y el modo de fases) y unas 450 en Rust, ya formateado.

| | Dónde estorbó |
|---|---|
| Go | • Igualar a Rust bit a bit pidió envolver cada producto en `mul()` por la fusión FMA, que la especificación permite y que en el código no se ve. Sin ese requisito, el código natural (`s += w*x`) funciona, pero no da lo mismo en ARM que en x86.<br>• Las constantes se calculan exactas en el compilador: hubo que escribir cada una como un solo literal.<br>• `math` es solo float64: raíz y valor absoluto de float32 piden conversiones.<br>• La red a mano sí rindió, pero hubo que probar dos formas para dar con la que no era más lenta.<br>• A favor: pprof viene incluido y el reparto con goroutines y un contador atómico son 15 líneas. |
| Rust | • El dueño de cada dato: para escribir en paralelo el estado siguiente mientras se lee el actual, hubo que separar una estructura de solo lectura (`Lectura`) del `&mut` del estado siguiente; no se puede llamar a un método de `&self` mientras se tiene prestado `self.sig` para escribir.<br>• Repartir cinco arreglos de salida entre hilos pide juntar cinco `par_chunks_mut` en una tupla de rayon.<br>• La biblioteca estándar no trae lector de argumentos (se escribió a mano) ni perfilador (se agregó el modo de fases).<br>• rayon se baja una vez de crates.io.<br>• A favor: vectoriza solo, sin escribir nada a mano. |

## Sin verificar

- **Todo se midió en ARM** (M2 Max y docker linux/arm64). El servidor de hoy es x86 (DigitalOcean). Ni la distancia entre los dos lenguajes ni los topes se comprobaron en x86. En x86, el Go de siempre (GOAMD64=v1) no usa FMA, y Rust compila de forma predeterminada para SSE2, que vectoriza 4 floats a la vez como NEON; no se midió.
- **`--cpus=1` en docker limita el tiempo, no el núcleo:** puede tocar un núcleo rápido o uno lento del M2. Un núcleo de un droplet de $6 es otra cosa.
- **Las cifras con 12 hilos son ruidosas** (hasta 30 %) por la carga de otra sesión. Las de un núcleo son más firmes.
- **Se probó una sola red, de 8-16-2.** Con redes más grandes, la parte de la red pesa más y la distancia probablemente crece; con menos vehículos y más sistemas, pesa menos. No se midió.
- **Que la suma salga igual en macOS y Linux sobre ARM no prueba que salga igual en x86**; lo más probable es que sí, porque no se usan funciones trascendentes ni FMA. Es lo que D-0023 deja abierto.
- **Los tiempos de compilación son de un programa de 400 líneas** y no dicen cómo crecen con un GWD grande.
- **Que Rust vectorice se vio en el ensamblador** (cuenta de instrucciones NEON), no instrucción por instrucción.
