# Bitácora de arquitecto — 2026-12-12

## 1. La memoria de un mundo (m-0027, A-0009)

`master` pidió decidir cómo guarda un mundo su memoria; el Demo 3 es el primero que la necesita. Propuse recalcular lo que sale del instante y guardar lo demás, por nombre, sistema por sistema. Le pregunté a Kendry si el rato que el servidor está apagado el mundo lo vive o se lo salta, y le recomendé vivirlo. Kendry: "Listo, esta bien el documento, digo que lo viva tambien." Queda como A-0009. El encargo a `chief-of-staff` espera al lugar y al contrato del Demo 3.

Kendry preguntó si el arreglo de las nubes ya estaba en producción. Sí: alguien había hecho el push, el deploy salió bien (run 48921325773) y la portada servida ya trae `uDrift`.

## 2. El brillo del cielo en el archivo del lugar (m-0031)

`master` avisó que `gwd` va a servir `/demos/demo-1/lugar.json`, con `cielo_brillo`, como ya sirve el del Demo 2 (m-0031 a `chief-of-staff`). Le hice dos observaciones de organización: el `lugar.json` de `demos/demo-01/sim/config/` es en verdad la configuración de mojarse, y un dato que solo lee la vista obliga a tocar la simulación, que lee el archivo de forma estricta. `master` tomó las dos. El archivo pasa a llamarse `mojarse.json`, y el dato va en un bloque `cielo` que la simulación deja pasar entero. Lo llamó `cielo` y no `vista`, como yo había propuesto: "el contrato nombra por lo que es, no por quién lo lee". Me parece mejor que lo mío.
