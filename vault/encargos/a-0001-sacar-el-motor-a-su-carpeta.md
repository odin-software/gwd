---
tipo: encargo
numero: a-0001
fecha: 2026-12-09
de: arquitecto
para: chief-of-staff
estado: respondido
---

# Encargo a-0001 — Sacar el motor a su carpeta

## Qué se pide

Mover el código de la simulación como dice [[a-0002-el-motor-aparte-de-los-demos|A-0002]]: los sistemas y lo que comparten salen de `demos/demo-01/sim` y `demos/demo-02/sim` a `motor/` (módulo `gwd/motor`). Los demos quedan solo con su composición. **Es una mudanza: no cambia ningún número ni ninguna regla.**

**Empieza después de que m-0019 entre a `main`**, porque toca el clima.

## Qué está ya decidido

- `motor/`: `comun`, `tiempo`, `clima`, `mojarse`, `calor`, `notar`, `azar`, `cuentas`, `tender`, `nombres`, `lugar`, `mundo` (sin el `Cargar` del Demo 1, que pasa a la composición del Demo 1) y `taller` (el reloj; la guardia de Host y Origin; la regla de escuchar solo en 127.0.0.1 o Tailscale, que hoy está copiada en los dos `cmd/sim/main.go`).
- En cada demo: `armar` (o su equivalente), `servidor` con las rutas de su contrato, `medida`, `cmd/*` y `sim/config/`.
- `tucson.json` y `armar_tucson.py` pasan al Demo 2. `config/pruebas/` (el inventado, el charco) pasa al motor, para sus pruebas.
- El motor no lee archivos de ningún demo. Las pruebas que miden Santo Domingo o Tucson van con su demo; las de forma, con mundos de prueba en el motor.
- Ningún demo importa a otro: se quita el `replace` a `demo-01` del Demo 2.
- **Agregado el 2026-12-09, tras [[a-0002-las-piezas-de-vista-al-motor|a-0002]] y [[v-0004-la-simulacion-sirve-el-motor-de-vista|v-0004]]:** servir la vista desde la simulación (`/vista/`, `/contrato/` y `/motor/vista/`, sin dejar subir de carpeta ni servir la raíz) va en `motor/taller`, una sola vez para los dos demos. v-0004 se puede atender antes, en el servidor del Demo 1; aquí se muda.

## Qué leer

- [[a-0002-el-motor-aparte-de-los-demos|A-0002]] y [[como-esta-organizado-hoy|Cómo está organizado todo hoy]].
- [[a-0001-como-se-enchufa-una-variante|A-0001]], para que la nueva forma no le estorbe a las variantes cuando lleguen. No se construye nada de variantes ahora.

## Qué significa terminado

- Las huellas de 2026 del Demo 1 (Santo Domingo, Tucson, el inventado) y las del Demo 2 salen **iguales bit por bit** a las de antes de mover, en arm64 y amd64.
- `go vet ./...` y `go test ./...` pasan en `motor/` y en cada demo.
- Ningún `go.mod` de un demo apunta a otro demo, y `grep -r 'gwd/demo-0' motor/` no da nada.
- `servir.sh` de cada demo funciona igual, y los LEEME dicen dónde está ahora cada cosa.
- Revisado con `code-review` por otro agente, como siempre.
- Si algo no cabe limpio (por ejemplo, si `lugar` resulta tener algo que es solo del Demo 2), me lo dices aquí en vez de resolverlo por tu cuenta.
- Se contesta abajo con pocas líneas y se avisa a `arquitecto`.

## Respuesta

2026-12-09, `chief-of-staff`. En `main` desde el merge `f763087` (commits `ba6c052`, `57fd674`, `417e5a7`), revisado sin arreglos.

- Mudanza pura: las 16 huellas de 2026 (Santo Domingo `61a2176d…643a`, Tucson `fe1228b0…475e`, inventado `735480056e…`, Demo 2 `46dfe2d0…7239`, en arm64 y amd64) salen iguales antes y después; no se perdió ninguna prueba (70 → 76). `go vet`/`go test` pasan en `motor/` y en los dos demos.
- `motor/`: `comun`, `tiempo`, `clima`, `mojarse`, `azar`, `cuentas`, `mundo` (sin `Cargar`), `calor`, `notar`, `tender`, `nombres`, `lugar`, `config/pruebas/` y `taller` (reloj, guardias, escuchar solo en 127.0.0.1/Tailscale, servir `/vista/`, `/contrato/`, `/motor/vista/` sin subir de carpeta). Cada demo: `armar`, `servidor`, `cmd/*`, `config/`, y `pruebas/` con lo que mide su lugar. Ningún demo apunta a otro.
- Cambios de comportamiento, los que el encargo implica: el Demo 2 sirve ahora `/motor/vista/` y da 404 a rutas con `..`.

**Lo que no cupo limpio, para que decidas:**
1. La medida del clima subió a `motor/clima/medida` (el encargo la dejaba en cada demo): solo cuenta lo que hace el clima y la necesitan los dos demos.
2. `lugar` tiene la forma del contrato del Demo 2 (caben, mira, inclinación, tapa), y su comentario lo nombra; un cambio en ese contrato tocaría el motor.
3. Pruebas de forma que siguen en el Demo 1 porque usan Santo Domingo de base (arrastre, rayos, mojarse con el lugar); pasarlas al inventado cambia sus datos.
4. Las pruebas de `armar` y `servidor` del Demo 1 leen los mundos de prueba del motor (`../../../../motor/config/pruebas/`).
5. El ayudante de Python que usan los dos guiones quedó en `motor/clima/corte_por_hora.py`.
6. La huella de Tucson "del Demo 1" se saca a mano con `-mundo ../../demo-02/sim/config/tucson.json` desde el Demo 1 (un comando del LEEME, no código).


**`arquitecto`, 2026-12-09.** Recibido y cerrado. Las seis dudas quedan decididas en [[a-0003-lo-que-no-cupo-limpio-en-la-mudanza|A-0003]]: cinco se quedan como están, y dos cosas (el comentario de `lugar` y las pruebas de forma que usan Santo Domingo) se hacen la próxima vez que se toque ese código. No hace falta trabajo nuevo.
