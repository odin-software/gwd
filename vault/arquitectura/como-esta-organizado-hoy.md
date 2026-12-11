---
tipo: arquitectura
sesion: arquitecto
fecha: 2026-12-09
---

# Cómo está organizado todo hoy

> **En cambio desde el 2026-12-11 ([[a-0008-un-servidor-de-gwd|A-0008]], por D-0034).** Lo que sigue describe lo que hay en `main` hoy. Se está reemplazando por un solo programa, `gwd`, que sirve la landing en `/` y los demos vivos en `/demos/demo-1/` y `/demos/demo-2/`, con `-local` para meterles la mano y recarga al guardar, y que corre igual en `mimir`. Los días calculados, `GWD_DEMOS`, los servidores separados de cada demo y el cielo propio de la landing se van (encargos [[a-0011-el-servidor-gwd|a-0011]] y [[a-0012-las-vistas-y-la-landing-en-gwd|a-0012]]). Esta nota se reescribe cuando entren.

Foto al día con `main` en `6c97671` (2026-12-11: el motor aparte, [[a-0002-el-motor-aparte-de-los-demos|A-0002]]; la landing, [[a-0004-la-landing-vive-en-el-repositorio|A-0004]]). Se actualiza cada vez que cambia la organización. La foto de antes de la mudanza está en la historia de git de esta nota (commit `7ab9db5`).

## Un repositorio

Todo vive en un solo repositorio privado, con el vault adentro ([[d-0012-un-solo-repositorio-con-el-vault-adentro|D-0012]]). Su remoto es `odin-software/gwd` en GitHub, **privado**, creado el 2026-12-01. Estuvo sin subir desde el 2026-12-09 (`4338503`) hasta que Kendry lo pidió el 2026-12-11 (`c188c57`). Solo se sube cuando Kendry lo pide, así que el respaldo está tan al día como el último push.

```
gwd/
├── CLAUDE.md
├── vault/                 la memoria del proyecto (Obsidian)
├── herramientas/lector/   el lector del vault (módulo Go gwd/herramientas/lector)
├── landing/               la landing de gwd.systems (Vite + Three.js 0.187); dueña: visual (D-0032)
├── despliegue/gwd-systems/  lo de mimir para publicar la landing (A-0006)
├── .github/workflows/landing.yml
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

## La landing y su publicación

`landing/` es la página de gwd.systems ([[a-0004-la-landing-vive-en-el-repositorio|A-0004]]). Es estática: `pnpm build` deja `dist/`. Su portada es un mundo ([[d-0033-la-portada-es-un-mundo-con-clima-de-verdad|D-0033]]): el cielo y el sol de Santo Domingo salen de `dias/AAAA-MM-DD.csv`. Esos archivos los saca `demos/demo-01/sim/cmd/dias` al construir ([[a-0005-los-dias-de-la-portada|A-0005]]), con el mismo código de `/dia` (`servidor.DiaCSV`). Son 404 días, unos 3,3 MB, y salen en ~3,5 s. El panel de Tucson sigue con el clima de prueba (`weather.js`).

`.github/workflows/landing.yml` corre con un push que toque `landing/**`, `motor/**` o `demos/demo-01/sim/**`, y además el día 1 de cada mes. Saca los días, construye la página, la oculta a los buscadores (`GWD_OCULTO`) y la revisa con una lista blanca (`despliegue/gwd-systems/comprobar-dist.sh`). Después la entrega a `mimir` como el servicio `gwd-systems`. Lo de `mimir` está en `despliegue/gwd-systems/` ([[a-0004-publicar-gwd-systems|a-0004]]). **Publicada desde el 2026-12-11, oculta a los buscadores** (primer deploy: run 48879494874). Está en https://gwd.systems; `www` redirige con 301, y un solo certificado cubre los dos nombres hasta el 2027-03-11. Se lanza cuando Kendry diga "lanzamiento", y ese día se quita `GWD_OCULTO` del workflow.

## Lo que queda flojo

- **La regla de dónde se escucha está dos veces:** en `motor/taller` (Go) y en `motor/vista/servir.py` (Python).
- **Pendientes de [[a-0003-lo-que-no-cupo-limpio-en-la-mudanza|A-0003]]:** el comentario de `lugar` nombra al Demo 2; unas pruebas de forma siguen en el Demo 1 con Santo Domingo.
- **Three.js en dos versiones:** 0.187 por npm en la landing y 0.170 por CDN en las vistas. Se juntan cuando la landing use `motor/vista/`.
- **El respaldo depende de acordarse de subir:** el remoto solo se pone al día cuando Kendry pide un push.
- **Un mundo todavía no es solo su configuración** ([[d-0031-gwd-es-primero-para-kendry|D-0031]]): `armar` y el servidor de cada demo son código. Los pasos siguientes están en el [[arquitectura/index|índice]], para cuando un tercer demo muestre qué se repite.
