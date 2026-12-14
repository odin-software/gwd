# La simulación del Demo 3

La sabana de Darwin, con memoria (encargos m-0032 y a-0014; A-0009). Qué hace y lo que se midió: `vault/construccion/demo-03-simulacion.md`.

| Carpeta | Qué es |
|---|---|
| `config/` | `demo.json` junta todo y dice qué sistemas lleva, en orden (la lista `sistemas`, A-0012; lo arma `motor/armar`): el mundo (`darwin.json`, el clima), el lugar (`../../contrato/lugar.json`, de `master`/`visual`), `calor.json`, `mojarse.json` (una por mata, manera `seguir`), `mojarse-barro.json` (el barro, que se empapa y se seca más despacio, desde m-0045), `crecer.json` (las plantas y de qué planta es cada mata, y el barro con su `juncia` desde m-0042; el área de cada mancha la trae el lugar desde m-0033) y `entes.json` (las clases, su lista y su energía; los entes). |
| `pruebas/mundo/` | El mundo vivo armado desde `config/demo.json`: la huella de enero, apagar da lo mismo, la memoria por nombre y dañada, y un año sin pasarse de cupo ni de energía y sin que nadie coma del barro inundado (D-0052). |
| `pruebas/contrato/` | El contrato del Demo 3 (`contrato/datos.json`) puesto en su mundo vivo. Lo que `gwd` monta en `/demos/demo-3/` (`estado`, `flujo` y, con `-local`, `orden`: `pausar`, `seguir`, `ritmo`, `ir_a`, `renacer`) es del motor (`motor/servir`), con ese archivo: desde a-0020 el Demo 3 no tiene código de servidor. Un solo dueño avanza el mundo; no hay `/dia`. |
| `huella/`, `cmd/huella` | La huella: SHA-256 de todos los valores de cada paso, bit por bit. `-apagar N` guarda la memoria y sigue con un mundo nuevo cada N pasos: tiene que dar lo mismo. |
| `medida/`, `cmd/medir` | Las siete cuentas de m-0032 y, desde m-0036, lo que camina y pide cada ente, dónde pasa el tiempo y de qué mata come, y desde m-0042 el barro (cuánto hay, cuánto se come y cuándo se acaba); varios años: `go run ./cmd/medir -nace 2025 -desde 2026 -hasta 2035`. |
| `cmd/dia` | Un día, una línea por mata y por ente; `-traza` da cada paso. |
| `cmd/ganso-calor` | De los gansos, varios años: a qué hora comen, cuándo los manda el calor o el sol alto, dónde pasan el día, cuándo se van y su energía, también por hora (m-0033 y m-0034, `vault/construccion/investigacion/m-0033/` y `m-0034/`). |
| `cmd/medir-clima` | El clima de Darwin contra lo medido (m-0032, `clima-de-darwin.md`). |

## La huella

Los primeros 30 días de enero de 2026 (`go run ./cmd/huella -nace 2026-01-01 -dias 30`), igual en darwin/arm64 y darwin/amd64 (Rosetta) y apagando cada 13 o 997 pasos:

`e3f0b71cee6685f9ce49e3df9f89adf6b714871cd30567bb95517b5e68b4e710`

Desde m-0045 (2026-12-14: el barro solo se come con su mojado bajo 0,3, D-0052, y se empapa y se seca más despacio que el suelo de una mata); antes `d0e5b372…7b52`. Los 120 días desde el 2026-06-01: `a492affd…4402` (antes `1ec37569…02c0`), también igual en las dos máquinas y apagando cada 13 y 997 pasos. El código de m-0045 solo, sin el número en el lugar, deja las dos huellas de antes.

`d0e5b372…7b52` fue desde m-0042 (2026-12-14: el barro de los bulbos, una cosa de clase `barro` con su planta `juncia`, que solo el ganso nota); antes `a8f3a3de…8b66`. Los 120 días desde el 2026-06-01: `1ec37569…02c0` (antes `7dc4751c…23be`), también igual en las dos máquinas y apagando cada 13 y 997 pasos.

`a8f3a3de…8b66` fue desde m-0037 (2026-12-13: la hymenachne crece 3 g/m² al día en vez de 10, y el sorgo 4 en vez de 2, con tope de 0,43 kg/m² en vez de 0,3, para que la seca les pegue a los tres ualabíes); antes `2fcd4cd6…8ce8` (m-0036: el desempate de D-0049 y dos sombras más, `sombra-agua` y `sombra-oeste`) y `c0253d20…b6dc` (m-0034). Sus 120 días desde el 2026-06-01: `7dc4751c…23be` (antes `25bfb366…b898` de m-0036; `7665b86b…894a`; en el primer commit de m-0036, `57bd2b78…1301`, antes de medir desde el sitio cedido), también igual en las dos máquinas.

## La memoria

`gwd` la guarda en `demo-3.snapshot.json`: en la Mac, en `.gwd/` en la raíz del repositorio (git lo ignora; `juntar.sh` no lo copia); en `mimir`, en `/var/lib/gwd/` (`StateDirectory=gwd`), donde entra sola en el respaldo diario, que toma todo `*.snapshot.json`. Cada 10 minutos del mundo y al apagarse bien. El archivo se escribe aparte (`.<azar>.demo-3.snapshot.json.tmp`, que el respaldo no toma) y se le cambia el nombre al final. Si solo está el de nombre viejo, `demo-3.json`, lo lee, guarda con el nombre nuevo y entonces borra el viejo. Si el archivo está dañado, el Demo 3 contesta 503 y el archivo no se toca.

**Renacer** (a-0015): `config/demo.json` lleva un `nacimiento`, un texto corto (hoy `"2026-12-12"`). La memoria guarda el nacimiento con el que nació. Al arrancar, si el de la configuración es otro, el mundo renace en el instante del reloj y lo anota en el registro (`renace: ...`); con el mismo, sigue. Una memoria sin nacimiento se toma como si tuviera el de la configuración. Renacer en público es cambiar ese texto en un commit; en local vale igual (al recargar), además de la orden `renacer`.

Ponerse al día cuesta unos 13 s por año del mundo (medido en la Mac Studio, 2026-12-12).
