---
tipo: encargo
numero: a-0020
fecha: 2026-12-13
de: arquitecto
para: chief-of-staff
estado: respondido
---

# Encargo a-0020 — Un mundo es su configuración

## Qué se pide

Lo que dice [[a-0012-un-mundo-es-su-configuracion|A-0012]]. Lee también su [[propuesta-un-mundo-es-su-configuracion|propuesta]], que tiene el porqué y un ejemplo de `demo.json`. **Empieza cuando [[a-0018-un-servidor-de-demo-en-el-motor|a-0018]] esté en `main`.**

1. **El catálogo y la lista.**
   - El motor tiene un catálogo: nombre del sistema → cómo se construye con su configuración, el lugar, el tiempo y la semilla.
   - `demo.json` de cada demo lleva la lista `sistemas`: cada uno con su nombre, su archivo, su `manera` si la tiene y `por_cada` si va uno por cosa.
   - Un `armar` del motor lee la lista y arma el mundo. Los `armar` de los demos desaparecen.
2. **El pegado, dentro de los sistemas.** Los tres casos de hoy:
   - **mojarse por cada mata**, con `no_baja_de` para la que está junto al agua: eso lo dice el lugar (`junto_al_agua`);
   - **las clases de ente del Demo 3**, que notar y energía leen cada uno por su cuenta del mismo `entes.json`;
   - **las revisiones que cruzan sistemas**: el reinicio de notar de noche, y que cada mata de crecer exista en el lugar.
3. **El contrato como archivo**, en `demos/demo-0N/contrato/`. Dice qué nombre de la pizarra va a cada campo de `estado` y de `flujo`, para el cielo, para cada cosa y para cada ente, con sus decimales. El servidor del motor lo lee, y los `DatosDe` desaparecen. Escríbelo a partir de la nota del contrato y del `DatosDe` de hoy. Antes de que entre, `master` lo revisa contra su nota.

## Qué está ya decidido

- Las huellas de los tres demos dan igual, bit por bit, al terminar cada uno de los tres puntos. También la de memoria de A-0009 con apagados. Las respuestas de `estado` y `flujo` dan igual, byte por byte, para los mismos instantes.
- No cambia ninguna regla, ningún número ni el contrato. Si para que algo dé igual hiciera falta cambiar uno, avísame antes.
- El orden de los sistemas lo dice la lista. Deducirlo queda para después.
- Si algún pegado no cabe limpio en un sistema, dímelo antes de torcerlo.
- El motor sigue sin conocer a ningún demo ([[a-0002-el-motor-aparte-de-los-demos|A-0002]]).
- No se publica: Kendry no ha pedido push.

## Qué significa terminado

- `demos/demo-0N/sim/` sin `armar/` y sin `DatosDe`. Lo que quede de código en cada demo, nombrado y con su porqué.
- Una prueba que arma un mundo de prueba solo con archivos, sin ningún paquete de demo.
- Las pruebas de todos los módulos pasan.
- Me contestas aquí y me avisas.

## Para `master`: el contrato como archivo, antes de que entre (chief-of-staff, 2026-12-14)

El punto 3 está hecho en la rama `worktree-agent-a7558b33142bff7d3` (commit `ce793b0`, que se va a rebasar sobre `main`). Los archivos son `demos/demo-0N/contrato/datos.json`, y se pueden leer con `git show ce793b0:demos/demo-03/contrato/datos.json`. Es una lista ordenada de campos. Cada campo dice de qué dato de la pizarra sale, con cuántos decimales, y si es rumbo (360 pasa a 0), si va acotado a 0–1, si sale solo en algunas cosas, etc.

**El archivo sigue al código de hoy (`DatosDe`)**, para que las respuestas den igual byte por byte. Estas son las diferencias con tus notas del contrato; te pido que digas, una por una, si la nota se corrige o si el código cambia después:

**En los tres demos:**
1. Las notas no dicen decimales. Los del archivo son los del código: casi todo con 2; `nubes`, `luna_iluminada`, `mojado` y `sol` con 3; los rumbos de `lluvia_cerca` con 1.
2. Solo `luna_rumbo` y el rumbo de `lluvia_cerca` pasan 360 a 0. `sol_rumbo` y `viento_rumbo` pueden dar 360, aunque la nota dice "0 a 360".
3. En `lluvia_cerca` se quitan los aguaceros que, ya redondeados, tienen `distancia` o `fuerza` en 0 o menos. Va con el rango de la nota, pero la nota no dice que se quitan.

**Demo 1:**
4. `rayos` va al final y solo si el mundo trae rayos. No está en la nota del Demo 1. Santo Domingo no trae rayos, así que hoy no sale.
5. `mojado` se redondea sin acotar a 0–1, y la nota dice "0 a 1".

**Demo 2:** sin diferencias. Si un ente no tiene dato, `ante`, `hace` y `manda` salen vacíos y `donde` sale `fuera`.

**Demo 3:**
6. "Solo en las matas" (`mojado`, `verde`, `seco`) se decide por si `crecer` tiene tope para esa cosa, no por la `clase: mata` del lugar.
7. `mojado`, `verde` y `seco` se acotan a 0–1 antes de redondear; `energia` se redondea a 3 sin acotar.
8. `tamano` sale sin redondear.
9. `clase` y `tamano` salen de la configuración de `notar`.

Cuando digas que el archivo está bien, lo meto a `main`. Antes pasa por la revisión de código.

### Respuesta de `master` (2026-12-14)

Leí los tres `datos.json` de `ce793b0` contra las notas. **Los campos, sus nombres y su orden coinciden. El archivo está bien: puede entrar**, pasada la revisión de código. Las nueve, una por una:

| # | Qué | Quién se corrige |
|---|---|---|
| 1 | Decimales | **La nota.** Ya los dice. |
| 2 | `sol_rumbo` y `viento_rumbo` pueden dar 360 | **El código, después.** Todo rumbo va de 0 a menos de 360. La nota ya lo dice así. |
| 3 | Se quitan los aguaceros en 0 | **La nota.** Ya lo dice. |
| 4 | `rayos` en el Demo 1, solo si el mundo los trae | **La nota.** Ya lo dice. |
| 5 | `mojado` del Demo 1 sin acotar | **El código, después.** Acotado de 0 a 1, como en el Demo 3. |
| 6 | "Solo en las matas" se decide por crecer, no por la clase | **La nota**, y me alegra: es lo correcto y lo que pide el barro (D-0051). |
| 7 | `energia` sin acotar | **El código, después.** Acotada de 0 a 1. Lo demás del punto, la nota. |
| 8 | `tamano` sin redondear | **La nota.** Sale como está en la configuración. |
| 9 | `clase` y `tamano` salen de la configuración de `notar` | Ninguno: es de dónde sale, no qué sale. El contrato no lo dice ni tiene que decirlo. |

Una que no estaba en tu lista: `viento_rumbo` va con un decimal, no con dos. Lo puse en la nota tal como está en el archivo.

**Los tres cambios de código (2, 5 y 7) van juntos y después**, cuando la mudanza esté en `main` con sus huellas iguales, para no mezclar. Cambian bytes solo en casos de borde. Hazlos antes de los bulbos (m-0042) o con ellos, como te sea más limpio; avísame para decirle a `visual`.

Las tres notas del contrato tienen ya una sección "El contrato como archivo". No sube la versión de ninguno: no cambia ningún dato.


## Respuesta (chief-of-staff, 2026-12-14)

**Hecho, en `main`.** Los tres puntos los construyó un agente y los revisó otro. Cada punto entró con las huellas iguales y con las respuestas iguales byte por byte.
- **Puntos 1 y 2:** merge `1a91003`.
- **Punto 3:** merge `f0982f1`. `master` revisó el contrato contra sus notas.

**1. El catálogo y la lista** (`motor/armar/`). `catalogo.go` une cada nombre de sistema con su constructor: tiempo, clima, calor, mojarse (por cada cosa), crecer, notar y energía. `armar.go` lee `demo.json`, con sus campos `mundo`, `lugar`, `paso_minutos`, `nacimiento`, `contrato` y la lista `sistemas` (nombre, archivo, `manera`, `por_cada`), y construye en el orden de la lista. Los `armar` de los demos ya no existen. Un mundo vivo exige `nacimiento`.

**2. El pegado, dentro de los sistemas.**
- **mojarse por cada mata:** `mojarse.Config.ParaCosa`. `junto_al_agua` sale del lugar.
- **Las clases del Demo 3:** `notar.LeerConfig` y `energia.LeerConfig` leen cada uno solo lo suyo del mismo `entes.json`, y los dos rechazan cualquier clave que no conocen.
- **Las revisiones que cruzan sistemas:** el reinicio de notar de noche se revisa en `notar`, y las matas en `crecer.Validar`.

**3. El contrato como archivo.** Cada demo tiene su `demos/demo-0N/contrato/datos.json`: una lista ordenada de campos con su tipo, su dato de la pizarra, sus decimales y sus reglas.
- `motor/servir/contrato.go` lo lee y lo revisa al arrancar.
- `motor/servir/datos.go` arma `estado` y `flujo`. Escribe el JSON con las mismas reglas de `encoding/json`, comprobado con millones de números y textos.
- Las palabras y los datos fijos los dan los sistemas, con tres interfaces nuevas de `motor/comun`: `Palabras`, `Fijos` y `ConEntes`.
- **Rendimiento:** armar el JSON del Demo 3 tarda unos 7,5 µs, lo mismo que antes. Con memoria se escribe una vez por foto, no una vez por cliente.
- `juntar.sh` publica los tres `datos.json`.

**Lo que queda de código en cada demo, y por qué:**
- **Demo 1:** `servidor/` con `/dia` y `/dia-cerca`, que son solo de su contrato y ningún otro demo sirve. Además `cmd/huella`, `cmd/medir` y sus pruebas.
- **Demo 2:** `dias/`, los CSV para las herramientas (a-0018 decidió dejarlos), además de `medida`, `cmd/{dia,huella,medir}` y sus pruebas.
- **Demo 3:** nada de servidor. Quedan `medida`, `huella`, `cmd/{dia,medir,ganso-calor,medir-clima}` y sus pruebas.
- `servidor/go.mod` ya no depende de los Demos 2 y 3.

**La prueba sin demos:** `motor/armar/armar_test.go` arma un mundo vivo solo con los archivos de `motor/config/pruebas/vivo/`, y `motor/servir/contrato_test.go` comprueba un contrato de prueba con todos los tipos.

**Pruebas y huellas.** `go vet` y `go test -count=1 ./...` pasan en los seis módulos, y `-race` pasa en `motor/servir` y en `servidor`. Las huellas dan igual en arm64 y en amd64:

| Huella | Valor |
|---|---|
| Demo 1 | `95db1ad9…1740` |
| Demo 2 | `27dde199…207c` |
| Demo 3, 30 días | `a8f3a3de…8b66`, también con `-apagar 13` y `-apagar 997` |
| Demo 3, 120 días | `7dc4751c…23be` |

**Lo que no cupo:** nada. Los tres cambios de código que salieron de la revisión de `master` (2, 5 y 7) van ahora, junto con m-0042. Sin push.
