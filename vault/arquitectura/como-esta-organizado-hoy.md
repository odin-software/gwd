---
tipo: arquitectura
sesion: arquitecto
fecha: 2026-12-09
---

# Cómo está organizado todo hoy

Foto del 2026-12-09, al día con `main` en `612f63d` (después de [[a-0002-el-motor-aparte-de-los-demos|A-0002]]). Se actualiza cada vez que cambia la organización. La foto de antes de la mudanza está en la historia de git de esta nota (commit `7ab9db5`).

## Un repositorio

Todo vive en un solo repositorio privado, con el vault adentro ([[d-0012-un-solo-repositorio-con-el-vault-adentro|D-0012]]). Sin remoto todavía.

```
gwd/
├── CLAUDE.md
├── vault/                 la memoria del proyecto (Obsidian)
├── herramientas/lector/   el lector del vault (módulo Go gwd/herramientas/lector)
├── motor/                 los sistemas y lo que comparten
│   ├── go.mod             módulo Go gwd/motor
│   ├── comun/ tiempo/ clima/ mojarse/ calor/ notar/
│   ├── azar/ cuentas/ tender/ nombres/ lugar/ mundo/ taller/
│   ├── config/pruebas/    mundos de prueba del motor
│   └── vista/             cielo, nubes, cortina, rumbos y servir.py (de visual)
└── demos/
    └── demo-NN/
        ├── contrato/
        ├── sim/           módulo Go gwd/demo-NN/sim: armar, servidor, cmd, config, pruebas
        └── vista/
```

## Las reglas que la sostienen

- **Un sistema vive en `motor/` desde que nace.** Vivir ahí no lo declara general (D-0022): dice que no es de ningún lugar.
- **Un demo solo compone:** qué sistemas lleva (`armar`), sus números (`sim/config/`), su servidor con las rutas de su contrato, sus medidas contra el lugar de verdad, su contrato y su vista.
- **Ningún demo importa a otro ni lee sus archivos.** Cada `go.mod` de demo apunta solo a `gwd/motor` (`replace gwd/motor => ../../../motor`).
- **El motor no lee archivos de los demos** ni importa sus paquetes. Sus pruebas usan `motor/config/pruebas/`.
- **Lo que mide un sistema va con el sistema** (`motor/clima/medida`); lo que lo compara con un lugar de verdad, con su demo ([[a-0003-lo-que-no-cupo-limpio-en-la-mudanza|A-0003]]).
- **Las variantes de una regla**, cuando lleguen, se escogen con `"manera"` en la configuración y viven en el paquete de su sistema ([[a-0001-como-se-enchufa-una-variante|A-0001]]). Hoy no hay ninguna.

## El motor por dentro

| Paquete | Qué es |
|---|---|
| `comun` | La pizarra: cada sistema deja y lee datos por nombre; ningún sistema importa a otro. Solo guarda números. |
| `tiempo`, `clima`, `mojarse`, `calor`, `notar` | Los sistemas. |
| `nombres` | Cómo se llaman en la pizarra los datos de cosas y entes (`cosa:<id>:<dato>`, `ente:<id>:<dato>`). |
| `lugar` | El archivo del lugar: qué cosas hay, dónde, qué les tapa el sol, cuántos caben. |
| `tender`, `azar`, `cuentas` | Lo que todos usan para dar lo mismo en cualquier máquina. |
| `mundo` | Corre los sistemas en orden y lee JSON sin aceptar nombres desconocidos. |
| `taller` | Lo común a los servidores: el reloj, dónde se escucha (D-0018), la guardia de Host y Origin, y servir `/vista/`, `/contrato/` y `/motor/vista/` sin subir de carpeta. |

## Cómo se ve cada demo

| Demo | Simulación | Vista sola |
|---|---|---|
| 1 | `:8124` (sirve también su vista) | `:8123/vista/` |
| 2 | su `servir.sh` (sirve también su vista) | `:8126/vista/` |

Las vistas importan lo común como `/motor/vista/...`. Ningún servidor sirve la raíz del repositorio.

## Lo que queda flojo

- **La regla de dónde se escucha está dos veces:** en `motor/taller` (Go) y en `motor/vista/servir.py` (Python).
- **Pendientes de [[a-0003-lo-que-no-cupo-limpio-en-la-mudanza|A-0003]]:** el comentario de `lugar` nombra al Demo 2; unas pruebas de forma siguen en el Demo 1 con Santo Domingo.
- **Un mundo todavía no es solo su configuración** ([[d-0031-gwd-es-primero-para-kendry|D-0031]]): `armar` y el servidor de cada demo son código. Los pasos siguientes están en el [[arquitectura/index|índice]], para cuando un tercer demo muestre qué se repite.
