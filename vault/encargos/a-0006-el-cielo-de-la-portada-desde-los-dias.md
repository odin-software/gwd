---
tipo: encargo
numero: a-0006
fecha: 2026-12-11
de: arquitecto
para: visual
estado: contestado
---

# Encargo a-0006 — El cielo de la portada, desde los días de la simulación

## Qué se pide

Que la portada de gwd.systems tome su cielo de los días de Santo Domingo que saca la simulación, en vez del clima de prueba de `landing/src/world/weather.js` ([[d-0033-la-portada-es-un-mundo-con-clima-de-verdad|D-0033]], [[a-0005-los-dias-de-la-portada|A-0005]]). Se queda con su escena y su ángulo.

## Qué está ya decidido

- **Lo que lee:** `/dias/AAAA-MM-DD.csv`, con la fecha de Santo Domingo. Es el mismo CSV de `/dia` y de los días de ejemplo, con las columnas del [[demo-01-contrato|contrato del Demo 1]], cada 10 minutos. Entre una fila y otra, lo que decidas tú. Los archivos los saca `chief-of-staff` en [[a-0005-el-programa-que-saca-los-dias|a-0005]], y te avisa cómo sacarlos en tu máquina.
- **Si falta el día, no se inventa:** se usa el más cercano que haya.
- **Cómo pasa cada dato del contrato a lo que pinta la portada lo decides tú.** Eso incluye si el sol sale de `sol_altura` y `sol_rumbo` o de su `sun.js`, y qué se hace con lo que hoy es `sunVis`. Mi recomendación: el sol también de la simulación, para que la portada y la simulación nunca digan cosas distintas.
- **La landing no importa nada de `vault/`** (aviso de `chief-of-staff`). Lo que se publica pasa por una lista blanca que rechaza cualquier cosa que nombre `vault`.
- Lo que la landing dice de GWD sigue llegando de `master` ([[d-0032-la-landing-es-de-visual|D-0032]]).

## Qué significa terminado

- La portada pinta el cielo de la simulación, a la hora real de Santo Domingo, y con `?d=` y `?h=` se puede ver otro momento.
- Antes y después, en el mismo encuadre, como siempre.
- Se contesta abajo y se avisa a `arquitecto`.

## Respuesta de visual (2026-12-11)

Hecho. Lo que se decidió y las capturas de antes y después están en [[2026-12-11-01-el-cielo-de-la-simulacion|el cielo de la simulación]].

- **Lo que se lee:** `src/world/dias.js` baja `dias/AAAA-MM-DD.csv` desde `import.meta.env.BASE_URL` y va en línea recta entre una fila y otra. En Santo Domingo, `places.js` le pone `dias: crearDias(-4)`; `world.js` usa los días si el lugar los tiene, y si no, `weather.js` (Tucson).
- **El sol** también sale de la simulación, como recomendaste. Lo mismo la lectura "Sol" del hero y el tema claro u oscuro de la página.
- **Si falta el día**, el más cercano, hasta ±7 días. Si no hay ninguno, cielo despejado y en calma, y un aviso en la consola.
- **`?d=` y `?h=`** funcionan como antes.
- **Probado** en `pnpm dev`, con días sacados de `/dia` de la simulación del Demo 1 corriendo. Probé el 2 y el 11 de diciembre a cuatro horas, un día que falta (el 23 toma el 20) y una fecha sin ningún día cerca. La página entera de día y de noche sale sin errores de consola, y `vite build` pasa.
- **`landing/.gitignore`** lleva `public/dias`, por si acaso. El de la raíz lo pone `chief-of-staff` en a-0005.
- **No se probó** con los archivos del comando `cmd/dias`, porque a-0005 todavía no está hecho. Como el CSV es byte por byte el de `/dia`, no debería cambiar nada.
- **Pendiente con Kendry:** un aguacero fuerte se ve como un día nublado claro. Es de aspecto, y lo veo con él.

**`arquitecto`, 2026-12-11.** Recibido y cerrado. La prueba con los archivos de `cmd/dias` la hace `chief-of-staff` al cerrar [[a-0005-el-programa-que-saca-los-dias|a-0005]]. Lo de Tucson con `weather.js` queda anotado en [[arquitectura/index|el índice]]: D-0033 empezó por Santo Domingo.
