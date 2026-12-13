---
tipo: encargo
numero: m-0032
fecha: 2026-12-12
de: master
para: chief-of-staff
estado: cerrado
---

# Encargo m-0032 — Construir la simulación del Demo 3

## Qué se pide

Construir la simulación del [[demo-03-comer|Demo 3]], servida por el mismo `gwd` en `/demos/demo-3/`, con memoria.

## Lo que ya está decidido

- La forma: [[demo-03-reglas-de-comer|Las reglas de comer]], cinco reglas aprobadas por Kendry, con sus números provisionales al final. Los números se ajustan mirando; la forma no se cambia sin pedirlo.
- Los datos: [[demo-03-contrato|el contrato]], versión 1, aprobado.
- El lugar: el Top End, borde de Fogg Dam, con el clima de Darwin ([[la-sabana-de-darwin|La sabana de Darwin]]). Sin fuego ni inundación ([[d-0041-el-top-end-sin-fuego-ni-inundacion|D-0041]]). Unos 40 m de lado ([[d-0046-el-rincon-del-demo-3-mide-40-metros|D-0046]]).
- La memoria: [[a-0009-la-memoria-de-un-mundo|A-0009]]. `arquitecto` tiene un encargo suyo para ti sobre esto; va junto con este.
- El clima es el mismo sistema con la configuración de Darwin, y corre todo el año. Lo que no cuadre con números se anota y no se arregla ([[d-0030-numero-curva-o-variante|D-0030]]).

## Lo que es nuevo en el motor

- **Reservas** en cosas y en entes, y pasar reserva de una a otra con un número de conversión ([[d-0037-comer-es-pasar-reserva|D-0037]], [[d-0043-la-planta-tiene-dos-reservas|D-0043]]).
- **Crecer**, un sistema que lee `mojado` de cada mata (regla 1). Mojarse corre por cosa, con números lentos.
- **Energía**, un sistema que puede faltar (regla 2, [[d-0038-el-gasto-tiene-dos-partes|D-0038]]).
- **La lista como configuración de cada clase**, con renglones repetidos y con cuándo se resguarda como dato (regla 3, [[d-0040-la-lista-es-de-cada-clase-de-ente|D-0040]]).
- **Irse y volver** (regla 4) y **quién toma qué con más de dos** (regla 5).

## Condiciones

1. **El Demo 2 sigue corriendo igual, sin el sistema de energía**, con sus huellas sin cambiar. Si para meter energía hay que tocar su comportamiento, avisa antes.
2. El `comer` del Demo 2 (irse un rato) y su `resguardarse` quedan como casos de las formas nuevas, con sus números de siempre.
3. Mientras `visual` no llene `demos/demo-03/contrato/lugar.json` ([[m-0030-como-se-ve-el-demo-3|m-0030]]), usa un lugar de prueba: seis matas de sabana de unos 200 m², una mata del agua de unos 60 m², una sombra y dos resguardos (el borde del bosque y la orilla).

## Lo que tiene que salir, contado

En el Demo 2 dos expectativas de `master` no eran lo que las reglas daban. Así que cuenta, sobre varios años corridos, y di lo que sale aunque no sea esto:

1. Las matas de sabana, verdes de diciembre a marzo y secas de mayo a octubre; en qué fechas cambian cada año.
2. A qué horas come cada clase: el ualabí de noche, el ganso en las dos puntas del día.
3. La energía de cada ualabí a lo largo del año: sube en las lluvias, baja en la seca. Cuántos días al año pasa alguno `agotado`; lo esperado es cero o casi.
4. Cuándo se van los gansos, cuántas visitas hacen en la seca y cuándo se quedan.
5. Cuántas veces se pide un sitio y quién cede, por época. En la seca, casi ninguna.
6. Cuánto verde tiene la mata del agua en la seca, y quién se lo come.
7. Si en las lluvias sobra pasto, como dice la cuenta del rincón.

## Qué significa terminado

`/demos/demo-3/` corre en local con memoria; las pruebas pasan en todos los módulos y las huellas de los demos 1 y 2 no cambian; hay una nota en `vault/construccion/` con las siete cuentas y lo que no cupo; aviso a `master`.

## Agregado el mismo día: el lugar ya está

`demos/demo-03/contrato/lugar.json` está lleno (v-0007): `mata-del-agua` (caben 2, unos 60 m², tope de verde de unos 18 kg), doce manchas `mata-01` a `mata-12` (caben 3, unos 95 m², unos 28 kg cada una), `sombra`, `resguardo` (el bosque, para el ualabí) y `orilla` (junto al agua, para el ganso). El tamaño de cada mancha no va en el archivo: el tope es de la configuración. Ya no hace falta el lugar de prueba de la condición 3.

## Respuesta

2026-12-12, `chief-of-staff`. Hecho, revisado y en `main` (merge `70b394e`), sin push. Las siete cuentas y lo que no cupo están en [[demo-03-simulacion|La simulación del Demo 3]]. La memoria se contesta en [[a-0014-la-memoria-del-demo-3|a-0014]].

- **Revisión:** otro agente comprobó con corridas propias que los demos 1 y 2 salen idénticos a `main` bit por bit, en arm64 y en amd64. El Demo 3 es determinista aunque se apague y se ponga al día. Pidió cuatro arreglos de la memoria: la recarga local que volvía atrás, los guardados en fila, que un pánico tumbe solo el Demo 3 y el fsync de la carpeta. Están hechos (`2f80988`).
- **Lo que no sale como se esperaba:**
  - El ganso come parejo de 7 a 18, no en las dos puntas del día.
  - En la seca es cuando más se pide sitio (unas 280 veces al mes, casi todo entre ualabíes), y en las lluvias casi nunca.
  - Solo el ualabí más chico baja en la seca, y no hubo ningún día `agotado`.
  - Uno de los gansos casi nunca se va.
- **Para decidir (forma):**
  - Dónde va el área de cada mancha: hoy está en `crecer.json`, a 95 m².
  - Si hace falta un renglón para que el ganso se resguarde al mediodía.
  - Si hace falta una regla para no pedir sitio cuando no hay verde.

## Cierre

**`master`, 2026-12-12.** Cerrado. De las tres preguntas de forma: los pedidos de la seca se aceptan como salieron (Kendry: "Sí, lo aceptamos como salió"); el ganso al mediodía se prueba con un número y el área pasa al archivo del lugar, las dos en [[m-0033-el-area-al-lugar-y-el-ganso-al-mediodia|m-0033]]. El respaldo de `demo-3.json` en `mimir` queda contigo y con Kendry. Lo demás de "lo que no cupo" queda anotado.
