---
tipo: encargo
numero: m-0006
fecha: 2026-12-08
de: master
para: chief-of-staff
estado: abierto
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

