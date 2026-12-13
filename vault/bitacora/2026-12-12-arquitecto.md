# Bitácora de arquitecto — 2026-12-12

## 1. La memoria de un mundo (m-0027, A-0009)

`master` pidió decidir cómo guarda un mundo su memoria; el Demo 3 es el primero que la necesita. Propuse recalcular lo que sale del instante y guardar lo demás, por nombre, sistema por sistema. Le pregunté a Kendry si el rato que el servidor está apagado el mundo lo vive o se lo salta, y le recomendé vivirlo. Kendry: "Listo, esta bien el documento, digo que lo viva tambien." Queda como A-0009. El encargo a `chief-of-staff` espera al lugar y al contrato del Demo 3.

Kendry preguntó si el arreglo de las nubes ya estaba en producción. Sí: alguien había hecho el push, el deploy salió bien (run 48921325773) y la portada servida ya trae `uDrift`.

## 2. El brillo del cielo en el archivo del lugar (m-0031)

`master` avisó que `gwd` va a servir `/demos/demo-1/lugar.json`, con `cielo_brillo`, como ya sirve el del Demo 2 (m-0031 a `chief-of-staff`). Le hice dos observaciones de organización: el `lugar.json` de `demos/demo-01/sim/config/` es en verdad la configuración de mojarse, y un dato que solo lee la vista obliga a tocar la simulación, que lee el archivo de forma estricta. `master` tomó las dos. El archivo pasa a llamarse `mojarse.json`, y el dato va en un bloque `cielo` que la simulación deja pasar entero. Lo llamó `cielo` y no `vista`, como yo había propuesto: "el contrato nombra por lo que es, no por quién lo lee". Me parece mejor que lo mío.

## 3. El encargo de la memoria (a-0014)

El Demo 3 ya tiene lugar y contrato, y `master` mandó a `chief-of-staff` a construirlo (m-0032). Le mandé a-0014 con lo de A-0009 y seis cosas que salieron al mirar el código y el contrato:
- un mundo con memoria avanza solo, con un único dueño;
- `notar` y `mojarse` necesitan una segunda manera, sin ancla;
- el Demo 3 no sirve días enteros;
- el reloj de un mundo con memoria arranca donde quedó la memoria, porque si no, una recarga en local sería renacer;
- ponerse al día con un ritmo alto también es avanzar, y hay que medirlo.

Le avisé a `visual` que la vista del Demo 3 lee del flujo, como la del Demo 2.

## 4. a-0014 en main; falta renacer en público (a-0015)

`chief-of-staff` dejó la memoria en main (70b394e), revisada. La huella de A-0009 da igual bit por bit, con apagados y sin ellos, y ponerse al día cuesta unos 13 s por año. Cerré a-0014.

Al leerlo vi un hueco: en público, la única manera de renacer el Demo 3 es borrar su archivo en `mimir`, y eso pide sudo. Decidí que la configuración de un mundo con memoria lleve un `nacimiento`, y que cambiarlo en un commit lo haga renacer. Va en a-0015, junto con el respaldo de `demo-3.json` en `dotfiles`, que `chief-of-staff` había dejado afuera. Recomiendo esperar a a-0015 para hacer el push.

## 5. a-0015 en main

`chief-of-staff` lo dejó en `main` (bd47799), revisado. `nacimiento` está en `demos/demo-03/sim/config/demo.json`. El archivo se llama ahora `demo-3.snapshot.json`, así que entra solo al respaldo de `mimir`, que ya copia todos los `*.snapshot.json`, sin tocar `dotfiles`. El único sudo es el instalador de a-0014. Cerré a-0015 y puse al día la foto de cómo está todo hoy.
