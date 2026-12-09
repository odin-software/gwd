---
tipo: arquitectura
sesion: arquitecto
fecha: 2026-12-09
---

# Cómo está organizado todo hoy

Foto del 2026-12-09, sobre `main` en `d1d7807` y el worktree de m-0017 (`agent-af8711b7…`, sin commit todavía). Se actualiza cada vez que cambia la organización.

## Un repositorio

Todo vive en un solo repositorio privado, con el vault adentro ([[d-0012-un-solo-repositorio-con-el-vault-adentro|D-0012]]). Sin remoto todavía.

```
gwd/
├── CLAUDE.md
├── vault/                 la memoria del proyecto (Obsidian)
├── herramientas/lector/   el lector del vault (módulo Go propio: gwd/herramientas/lector)
└── demos/
    ├── demo-01/
    │   ├── contrato/      días de ejemplo en CSV
    │   ├── sim/           módulo Go gwd/demo-01/sim
    │   └── vista/         página web con Three.js
    └── demo-02/
        ├── contrato/      lugar.json
        ├── sim/           módulo Go gwd/demo-02/sim (en construcción, m-0017)
        └── vista/         página web con Three.js
```

## La simulación del Demo 1 (`gwd/demo-01/sim`)

Unas 5.000 líneas de Go. Por dentro ya está partida como un motor, aunque viva en la carpeta de un demo:

| Paquete | Qué es | ¿Sabe del Demo 1? |
|---|---|---|
| `comun` | La pizarra: cada sistema deja y lee datos por nombre; ningún sistema importa a otro. | No |
| `tiempo` | El momento y el sol. | No |
| `clima` | Las cinco reglas del clima. Corre Santo Domingo y Tucson sin cambiar código. | No |
| `mojarse` | Mojarse, para una cosa. | No |
| `azar`, `cuentas` | Sorteos por llave y cuentas que dan lo mismo en arm64 y amd64. | No |
| `mundo` | `Mundo` (corre sistemas en orden), `LeerJSON`, y `Cargar`, que arma **el** Demo 1. | Solo `Cargar` |
| `servidor` | HTTP, el reloj del taller y las guardias de D-0018. | Sí: las rutas y los datos son los del contrato del Demo 1 |
| `medida`, `cmd/*` | Medir contra lo real, huellas, el binario. | Sí |
| `config/` | Los números de Santo Domingo y de Tucson, y mundos de prueba. | Son los datos |

## La simulación del Demo 2 (`gwd/demo-02/sim`, en construcción)

Su `go.mod` apunta al Demo 1 con `replace gwd/demo-01/sim => ../../demo-01/sim`. Así usa **el mismo código**, no una copia ([[d-0026-cada-demo-es-otro-lugar|D-0026]]):

- De `demo-01`: `comun`, `tiempo`, `clima`, `azar`, `cuentas`, `mundo.Mundo` y `mundo.LeerJSON`, y el reloj del taller (`servidor.Reloj`).
- Propios: `calor` (el calor de las cosas), `notar` (notar y reaccionar), `lugar`, `nombres`, `armar` (junta los cuatro sistemas), su `servidor` (mismo trato que el del Demo 1, con los datos de su contrato), `medida` y `cmd/*`.

`nombres` fija una convención que es de todo el motor, no del demo: los datos de cada cosa y de cada ente van en la pizarra como `cosa:<id>:<dato>` y `ente:<id>:<dato>`, y lo que es texto va como número de orden, porque la pizarra solo guarda números.

## Las vistas

Dato de `visual` (2026-12-09): la vista del Demo 2 importa tal cual el cielo, las nubes y las cortinas de lluvia del Demo 1 desde `../../demo-01/vista/` (`cielo.js`, `nubes.js`, `cortina.js`; `nubes.js` arrastra `escena.js` del Demo 1 por `direccionDeRumbo`). Para que eso funcione, se sirve la carpeta `demos/` entera, en el puerto 8126. Es lo primero que se repite de verdad entre vistas.

## Lo que ya muestra la foto

1. **El motor existe, pero vive dentro del Demo 1.** Los sistemas no nombran ningún lugar ([[d-0022-la-forma-es-del-sistema-los-numeros-del-mundo|D-0022]]); lo que los ata al Demo 1 es solo la carpeta.
2. **Los demos empiezan a depender unos de otros.** Hoy el Demo 2 depende del Demo 1, en la simulación y en la vista. Si un Demo 3 lleva el calor de las cosas, dependería del Demo 2, y así en cadena.
3. **Mezcla en dos paquetes.** `mundo` tiene una parte del motor (`Mundo`, `LeerJSON`) y una del Demo 1 (`Cargar`); `servidor` tiene el reloj y las guardias, que son de todos, y las rutas del contrato, que son de cada demo.
4. **Cambiar el clima cambia los dos demos a la vez.** Es lo que se quiere (mismo código), y las huellas de Santo Domingo y Tucson en las pruebas del Demo 1 lo vigilan.
