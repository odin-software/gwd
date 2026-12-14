---
tipo: contrato
demo: 3
version: 3
fecha: 2026-12-12
duena: master
estado: aprobado por Kendry el 2026-12-12
---

# Demo 3 — El contrato

Los datos que la simulación del [[demo-03-comer|Demo 3]] deja y la vista lee. Lo escribió Claude a partir de las reglas aprobadas ([[demo-03-reglas-de-comer|Las reglas de comer]]); Kendry lo aprobó el 2026-12-12 ("sí, aprobado"). Esta nota es de `master`: para cambiarla se pide con un encargo.

Tiene tres partes, como el del Demo 2: lo del cielo, lo de cada cosa y lo de cada ente.

## Lo del cielo

Igual que en el [[demo-02-contrato|contrato del Demo 2]], versión 5, con los mismos nombres, unidades y rangos: `momento`, `sol_altura`, `sol_rumbo`, `luna_altura`, `luna_rumbo`, `luna_iluminada`, `lluvia`, `nubes`, `temperatura`, `viento_fuerza`, `viento_rumbo`, `rayos` y la lista `lluvia_cerca`.

- `momento` es la hora de Darwin, que no cambia en el año: nueve horas y media delante de la hora universal (sin verificar).
- No hay un `mojado` del lugar: aquí `mojado` es de cada mata.

## Lo de cada cosa

`cosas` es una lista: un elemento por cada sitio donde un ente puede estar. Hay de cuatro clases, y la clase se nota en qué datos trae ([[d-0002-un-sistema-aplica-donde-existe-lo-que-necesita|D-0002]]): lo que crece, que son las matas y el barro, trae reservas; la sombra y el resguardo, no.

| De cada cosa | Qué es | Unidad | Rango | Quién lo deja |
|---|---|---|---|---|
| `nombre` | Cómo se llama. No cambia. | Texto, como `mata-del-agua` | | La configuración del lugar |
| `sol` | Cuánto sol le da ahora | Fracción | 0 a 1 | El calor de las cosas |
| `calor` | Qué tan caliente está | Grados Celsius | Sin tope | El calor de las cosas |
| `caben` | Cuántos entes caben. No cambia. | Número entero | 1 en adelante | La configuración del lugar |
| `entes` | Los nombres de los que están ahí ahora | Lista de textos | De 0 a `caben` | Notar y reaccionar |
| `mojado` | Solo en lo que crece: las matas y el barro. Qué tanta agua tiene a mano: hace de agua del suelo. | Fracción | 0 a 1 | Mojarse |
| `verde` | Solo en lo que crece. Cuánto verde le queda, de su tope. En el barro, lo verde son los bulbos. | Fracción | 0 a 1 | Crecer |
| `seco` | Solo en lo que crece. Cuánto seco le queda, de su tope. En el barro vale siempre 0. | Fracción | 0 a 1 | Crecer |

- `verde` y `seco` van como fracción del tope de esa mata, para que la vista no necesite saber cuánto pasto es. El tope es un número de la configuración.
- Comer baja `verde` o `seco`; eso lo hace el sistema de energía, pasando reserva ([[d-0037-comer-es-pasar-reserva|D-0037]]).

## Lo de cada ente

`entes` es otra lista: un elemento por cada ente. Son 4 o 5, de dos clases.

| De cada ente | Qué es | Unidad | Rango |
|---|---|---|---|
| `nombre` | Cómo se llama. No cambia. | Texto | |
| `clase` | De qué clase es | Texto: `ualabi`, `ganso` | |
| `tamano` | Su tamaño, que decide quién cede. No cambia. | Número | Más de 0 |
| `donde` | En qué cosa está, o `fuera` si se fue del rincón | Texto | |
| `hace` | Qué está haciendo | Texto: `come`, `descansa`, `se_resguarda`, `pide`, `visita` | |
| `ante` | A quién le pide, o ante quién acaba de ceder. Casi siempre vacío. | Texto | |
| `calor` | Qué tanto calor siente | Grados Celsius | Sin tope |
| `energia` | Cuánta le queda, de su tope | Fracción | 0 a 1 |
| `agotado` | Si está en cero ([[d-0039-en-cero-el-ente-queda-agotado\|D-0039]]) | Sí o no | |
| `manda` | Cuál renglón de su lista manda ahora | Texto: `resguardarse`, `no_pasarse_de_calor`, `comer_urgente`, `ceder`, `comer`, `irse`, `lo_demas` | |

- `clase` y `tamano` son nuevos frente al Demo 2: con varios entes de la misma clase hacen falta los dos.
- `visita` es lo que hace un ente que volvió a mirar y todavía no decide si se queda (regla 4).
- `calor` es, como en el Demo 2, el del cuerpo calculado como el de una cosa. En un animal de sangre caliente es una aproximación a "cuánto calor siente", y está sin verificar.

## El archivo del lugar

`demos/demo-03/contrato/lugar.json`, con el mismo formato del Demo 2, más:

- el bloque `cielo` con `brillo`: 21,85 en Fogg Dam;
- de cada cosa, `clase`: `mata`, `sombra`, `resguardo` o, desde la versión 3, `barro`;
- de cada mata, `junto_al_agua`: sí o no. Una mata junto al agua no baja de `mojado`;
- de una cosa que se inunda, si quiere, `se_come_con_mojado_bajo_de`: de más de 0 a 1. Con su `mojado` en ese número o más, nadie puede comer de ella. Hoy solo lo lleva el barro, con 0,3 ([[d-0052-el-barro-se-come-cuando-baja-el-agua|D-0052]]). La vista no lo necesita;
- de cada mata, desde la versión 2, y del barro, `area`: cuánto suelo cubre, en metros cuadrados. Es del lugar: lo dibuja la vista y de ahí saca la simulación el tope de pasto, con los kilos por metro de la planta, que son de la configuración.

Lo llenó `visual` con Kendry el 2026-12-12 (encargos [[m-0030-como-se-ve-el-demo-3|m-0030]] y [[v-0007-el-lugar-del-demo-3-al-contrato|v-0007]]): `mata-del-agua` en el origen, doce manchas de sorgo de unos 95 m² (`mata-01` a `mata-12`) a 10, 20 y 30 m del agua, una `sombra` y un `resguardo` en el borde del bosque. `master` agregó `orilla`, el resguardo del ganso junto al agua, y dejó en 2 los que caben en la mata del agua.

## Lo que se guarda

Es memoria, según [[a-0009-la-memoria-de-un-mundo|A-0009]]: de cada cosa que crece, `mojado`, `verde` y `seco`; de cada ente, `energia`, `donde`, y cuándo le toca volver si está fuera. Lo demás sale del instante.

## Lo que el taller le puede pedir a la simulación

Lo mismo que en el Demo 2 (`pausar`, `seguir`, `ritmo`, `ir_a`), más `renacer`, que A-0009 pide como orden aparte. En local, saltar hacia atrás es renacer.

## Lo que queda fuera, a propósito

- El fuego y la inundación ([[d-0041-el-top-end-sin-fuego-ni-inundacion|D-0041]]).
- Nacer y morir ([[d-0035-el-demo-3-es-comer|D-0035]]).
- El sol como condición para crecer (regla 1).

## Historia

- **Versión 3, 14 de diciembre de 2026.** Una cosa nueva, `barro`, de clase `barro`: en [8.7, 0, 0], 60 m², caben dos. Trae `mojado`, `verde` y `seco` como las matas; su `verde` son los bulbos del ganso ([[d-0051-los-bulbos-del-ganso|D-0051]], encargo [[m-0042-los-bulbos-del-ganso|m-0042]]). Va al final de la lista, así que ninguna otra cosa cambia de sitio. Ningún campo cambia de nombre ni de rango. Además, todo rumbo va de 0 a menos de 360: ya no sale 360. El mismo día entró en el archivo del lugar el campo opcional `se_come_con_mojado_bajo_de` ([[m-0045-el-barro-se-come-cuando-baja-el-agua|m-0045]]); no cambia ningún dato que la vista lea, así que la versión no sube.
- **Versión 2, 12 de diciembre de 2026.** `area` de cada mata en el archivo del lugar. Antes estaba en la configuración de crecer; lo hizo notar `chief-of-staff` al construir.
- **Versión 1, 12 de diciembre de 2026.** La primera, propuesta por Claude y aprobada por Kendry.

## El contrato como archivo

Desde A-0012 este contrato existe también como archivo, `demos/demo-03/contrato/datos.json`: la lista ordenada de campos, de qué dato sale cada uno y cómo se escribe. **Esta nota manda; el archivo dice lo mismo.** Revisado por `master` el 2026-12-14 contra el archivo de `ce793b0`.

Cómo se escribe cada dato, que antes no estaba dicho:

- **Decimales.** Dos, salvo: tres en `nubes`, `luna_iluminada`, `mojado`, `verde`, `seco`, `energia` y el `sol` de cada cosa; uno en `viento_rumbo` y en el `rumbo` de `lluvia_cerca`.
- **Rumbos.** Van de 0 a menos de 360: un 360 se escribe 0. Hoy lo cumplen `luna_rumbo` y el rumbo de `lluvia_cerca`; `sol_rumbo` y `viento_rumbo` todavía pueden dar 360 y se corrigen en el código después de la mudanza.
- **`lluvia_cerca`.** Un aguacero cuya `distancia` o `fuerza`, ya redondeada, da 0 o menos no sale en la lista.
- **`mojado`, `verde` y `seco` salen en las cosas que crecen**, no "en las matas": lo decide que la cosa tenga crecer, no su clase. Es lo que hará falta para el barro de [[d-0051-los-bulbos-del-ganso|D-0051]], y es la regla de siempre: un sistema aplica donde existe lo que necesita ([[d-0002-un-sistema-aplica-donde-existe-lo-que-necesita|D-0002]]). Van acotados de 0 a 1.
- **`energia`** va de 0 a 1. Hoy se redondea sin acotar; se acota después de la mudanza.
- **`tamano`** sale tal como está escrito en la configuración, sin redondear.
- **Un ente sin dato** sale con `ante`, `hace` y `manda` vacíos y `donde` en `fuera`.
