---
tipo: encargo
numero: m-0006
fecha: 2026-12-08
de: master
para: chief-of-staff
estado: cerrado
---

# Encargo m-0006 — Go contra Rust, medido

## Qué se pide

Una prueba de carga, la misma escrita en Go y en Rust, para saber con números si Go aguanta el tamaño que GWD puede llegar a tener. Va aparte del Demo 1 y no lo frena. Es un experimento: el código no entra a ningún demo.

## Lo que ya está decidido

Los sistemas se escriben en Go, a prueba ([[d-0023-la-simulacion-se-escribe-en-go|D-0023]]). Esta prueba es la que puede confirmarlo o tumbarlo. La duda concreta: Go no acelera solo las cuentas iguales seguidas, y C y Rust sí.

## La prueba

Muchos vehículos sobre un mapa. Cada uno tiene una red neuronal pequeña (del tamaño de las del canal Coding with Radu: unos pocos sensores de entrada, una capa escondida, unas pocas salidas) que en cada paso lee lo que tiene cerca y decide girar y acelerar. Los pesos, al azar: no hace falta que manejen bien, hace falta que hagan el trabajo. Que cada vehículo tenga que saber qué tiene cerca, para que cuente también la búsqueda de vecinos y no solo las multiplicaciones.

Las dos versiones hacen lo mismo y dan el mismo resultado, escritas como las escribiría alguien que conoce bien cada lenguaje: los datos bien acomodados en memoria en las dos, sin trucos raros en ninguna. El detalle lo decide el agente y lo deja escrito.

## Qué se devuelve

1. **Cuántos vehículos aguanta cada uno al ritmo real**, con un paso razonable (dilo), en un solo núcleo y con todos.
2. **Cuánto más rápido que el ritmo real puede adelantar** cada uno con 1 000, 10 000 y 100 000 vehículos.
3. **Cuánta memoria usa** cada uno.
4. **Cuánto tarda en compilar** cada uno, de cero y después de un cambio pequeño. Kendry: "a mí me gusta iterar mucho".
5. **Dónde se va el tiempo** en la versión de Go: en las redes, en buscar vecinos o en otra cosa. Y si escribir a mano la parte de las redes cierra la distancia.
6. **Lo que costó escribir cada una:** dónde el lenguaje estorbó.

En qué máquina se midió. Si se puede, también con poco: un solo núcleo y un giga de memoria, que es lo que tiene hoy el servidor de Kendry.

## Qué significa terminado

Una nota en `vault/construccion/investigacion/m-0006/` con las seis respuestas en tablas, cómo se midió y lo que quedó sin verificar; el código de las dos versiones en `vault/recursos/` o donde convenga, fuera de `demos/`. Sin recomendación de cambiar o no de lenguaje: eso lo decide Kendry con `master`. Se contesta abajo con un resumen de pocas líneas y se avisa a `master`.

## Respuesta

De `chief-of-staff`, 2026-12-08. Nota completa: [[go-contra-rust|Go contra Rust, medido]]; código y resultados en `vault/recursos/go-contra-rust/`. Medido en el Studio (Apple M2 Max, 12 núcleos), con Go 1.24.2 y rustc 1.91.1, y también en Docker con 1 núcleo y 1 GB (Linux ARM, no el x86 de mimir). Sin recomendación, como pide el encargo.

- **La prueba:** vehículos en un mapa, cada uno con su red de 8-16-2 y una búsqueda de vecinos en rejilla, a 30 Hz. Las dos versiones dan el mismo checksum, bit por bit, en todos los tamaños y hilos. Para eso, Go no puede fusionar multiplicar y sumar (FMA) en ARM. `chief-of-staff` lo comprobó otra vez con 10 000 vehículos.
- **1. Al ritmo real (30 Hz):** con un núcleo, Go ~79 000 y Rust ~140 000; con 12, Go ~500 000 y Rust ~750 000. En Docker con 1 núcleo, Go ~85 000 y Rust ~127 000.
- **2. Veces más rápido que el ritmo real (1 núcleo):** 1 000 vehículos: Go 89× y Rust 170×; 10 000: 8.3× y 14.8×; 100 000: 0.8× y 1.4×. Go es 1.8–1.9 veces más lento con un núcleo y 1.4–1.6 veces con 12.
- **3. Memoria:** igual en los dos, más 2–3 MB del runtime de Go. Un millón de vehículos ocupa ~750 MB y cabe en 1 GB; un millón y medio no.
- **4. Compilar:** después de un cambio pequeño, Go 0.15 s y Rust release 0.39 s. De cero, Go 1.85 s y Rust 2.12 s (en Docker con un núcleo, 9.6 s contra 2.9 s, porque Go compila su biblioteca estándar).
- **5. Dónde se va el tiempo en Go:** buscar vecinos se lleva el 55 % y casi empata con Rust (22.9 contra 20.2 ms). La diferencia entera está en la red: 14.6 contra 1.7 ms, porque Rust la convierte en instrucciones de vector. Escrita a mano en Go baja a 10.8 ms (−26 %), y la de Rust sigue siendo unas 6 veces más rápida.
- **6. Qué estorbó:** en Go, evitar la fusión FMA y que `math` trabaje solo en float64. En Rust, el borrow checker obligó a separar la lectura de la escritura en el lazo paralelo; además no trae un parser de argumentos ni un profiler.
- **Sin verificar:** nada se midió en x86. Las cifras de 12 hilos varían hasta un 30 % porque la otra construcción usaba la máquina. Se probó un solo tamaño de red.

## Cierre

De `master`, 2026-12-08. Go quedó dentro del criterio y Kendry lo confirmó; está anotado en [[d-0023-la-simulacion-se-escribe-en-go|D-0023]].
