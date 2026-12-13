---
tipo: encargo
numero: m-0031
fecha: 2026-12-12
de: master
para: chief-of-staff
estado: abierto
---

# Encargo m-0031 — El brillo del cielo, en el archivo del lugar

## Qué se pide

Que `cielo_brillo` llegue a la vista en el archivo del lugar de cada demo. Lo pidió `visual` después de [[d-0045-el-cielo-de-noche|D-0045]]; el contrato ya lo dice (versión 5 en los demos 1 y 2).

`master` no tocó los archivos: `motor/mundo` y el servidor del Demo 2 rechazan las claves que no conocen.

1. **Demo 2:** `demos/demo-02/contrato/lugar.json` gana `"cielo_brillo": 20.7`, al lado de `cosas`. La simulación lo acepta y no hace nada con él.
2. **Demo 1:** nace `demos/demo-01/contrato/lugar.json` con `"cielo_brillo": 17.3`, y `gwd` lo sirve en `/demos/demo-1/lugar.json`, como ya sirve el del Demo 2. Hoy esa ruta da 404 a propósito en `servidor/gwd_test.go`; la prueba cambia. El `lugar.json` de `demos/demo-01/sim/config/` es otra cosa y sigue sin servirse.
3. **Demo 3**, cuando exista: 21.85.

## Lo que ya está decidido

- El nombre, la unidad y el rango: `cielo_brillo`, magnitudes por segundo de arco cuadrado, de 16 a 22, más alto es más oscuro. Los valores salen de [[el-cielo-de-noche-en-santo-domingo|El cielo de noche en Santo Domingo]].
- Solo lo lee la vista. Ningún sistema lo usa.

## Qué significa terminado

Los dos archivos tienen el dato, `gwd` los sirve en local y las pruebas de los cuatro módulos pasan. Aviso a `master` y a `visual`. Se publica cuando Kendry pida el push.

## Cambio del mismo día, por dos recomendaciones de `arquitecto`

Manda esto sobre lo de arriba donde no coincidan.

1. **El dato va en un bloque `cielo`:** `"cielo": { "brillo": 20.7 }` en el Demo 2 y `"cielo": { "brillo": 17.3 }` en el Demo 1. La simulación deja pasar el bloque `cielo` entero sin revisar lo que trae, para que un dato nuevo del cielo no obligue a tocarla. `arquitecto` propuso llamarlo `vista`; `master` lo llama `cielo` porque el contrato nombra las cosas por lo que son y no por quién las lee: mañana un sistema puede querer la luz de la noche.
2. **En el Demo 1, `demos/demo-01/sim/config/lugar.json` pasa a llamarse `mojarse.json`**, que es lo que es. Así `lugar.json` significa una sola cosa en los dos demos.
