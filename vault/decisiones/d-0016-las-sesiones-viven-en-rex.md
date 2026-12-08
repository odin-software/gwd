---
tipo: decision
numero: 16
fecha: 2026-12-07
estado: vigente
propuso: Kendry (Rex y los agentes eficientes); Claude (los subagentes propios)
aprobo: Kendry, en la sesión `master`
---

# D-0016 — Las sesiones viven en Rex, y `chief-of-staff` delega en subagentes

## Qué se decidió

- Las tres sesiones (`master`, `visual`, `chief-of-staff`) son pestañas de la sesión `GWD` de Rex. Herdr ya no se usa.
- `chief-of-staff` corre en Opus con esfuerzo medio.
- `chief-of-staff` delega en subagentes de Claude Code, lanzados desde su propia sesión, en Opus. Ya no hay terminales hijas.
- Los agentes tienen que ser eficientes: un encargo estrecho (una tarea, qué leer, qué significa terminado), devuelven la conclusión y no el recorrido, y no se lanza uno para lo que `chief-of-staff` resuelve con pocas lecturas.
- Una sesión avisa a otra escribiendo en su pestaña con `rex send`.

Cambia el cómo de [[d-0011-cada-sesion-tiene-su-oficio|D-0011]] y de [[c-0001-como-trabaja-chief-of-staff|C-0001]] (los agentes hijos de `hc`); los oficios y las dueñas de [[d-0014-como-cooperan-las-sesiones|D-0014]] siguen igual.

## Por qué

- Kendry pasó a Rex: "Estamos usando Rex, así que COS no existe más. Tenemos que crearlo acá."
- Kendry pidió que los agentes de `chief-of-staff` sean eficientes. Claude propuso qué significa eso (las cuatro reglas de arriba) y Kendry lo aprobó.
- Claude recomendó los subagentes propios frente a abrir terminales de Rex: a `chief-of-staff` le vuelve solo la conclusión y no hay pantallas que leer. Cada terminal sería un Claude entero.
- Los hijos se quedan en Opus y no en un modelo más barato: en la investigación del clima, un error de un agente llegó hasta el contrato.

## Lo que se pierde

Kendry ya no puede mirar a los agentes trabajar, como en el menú de Herdr. Ve lo que `chief-of-staff` le cuenta. Si eso estorba, se revisa.
