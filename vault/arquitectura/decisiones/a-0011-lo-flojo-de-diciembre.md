---
tipo: decision
numero: a-0011
fecha: 2026-12-13
de: arquitecto
estado: vigente
---

# A-0011 — Lo que quedaba flojo

Kendry, 2026-12-13: "lo que queda flojo, trabajémoslo". Revisé cada punto de [[como-esta-organizado-hoy|Cómo está organizado todo hoy]] contra el código de hoy. Nada de esto cambia un número, el contrato ni cómo se ve un mundo, y todo cuesta poco deshacer, así que lo decido yo.

## Qué se decidió

1. **Un solo servidor de demo, en el motor.** Los tres servidores de demo repiten lo mismo: `estado`, `flujo`, `orden`, el reloj y leer un momento. Son unas 1400 líneas, y lo único propio de cada uno es cómo pasa la pizarra a los datos de su contrato (`DatosDe`). Además, el Demo 3 trae el dueño que avanza un mundo con memoria, y eso tampoco es suyo: sirve a cualquier mundo con memoria.
   - Todo eso pasa a un paquete del motor. Cada demo le da solo su `DatosDe` y, si tiene, sus rutas propias.
   - Un demo nuevo trae, gratis, el flujo, el taller y la memoria.
   - Las rutas, las respuestas y las huellas no cambian.
2. **El Demo 2 deja de servir días enteros.** Su vista lee del flujo desde a-0012, y ninguna página pide `/dia`, `/dia-cerca`, `/dia-cosas` ni `/dia-entes` del Demo 2. Esas rutas eran lo que salía caro en `mimir` (el primer punto flojo), y sin ellas el problema desaparece. El código que escribe los CSV se queda para las herramientas de la simulación. El Demo 1 sigue sirviendo sus días, porque su vista los usa.
3. **Una sola versión de three.js, servida por `gwd`.** Hoy las vistas la bajan en la 0.170 de un CDN de afuera, y la landing la compila en la 0.187.
   - Todas pasan a la 0.187, con la versión exacta, sin `^`.
   - Las vistas la toman de `motor/vista/three/`, una copia de solo los módulos que usan, y la sirve `gwd`. Así el sitio no depende de un servidor ajeno para abrir.
   - La landing sigue con la de npm, en la misma versión. Si una sube, suben las dos.
   - `visual` comprueba con capturas que nada se vea distinto.
4. **Los lugares, escritos una sola vez.** La lista que une cada lugar con su demo vive en `gwd` (`var lugares`), y `gwd` la sirve en `/mundos/lugares.json`. Las páginas de la visita la leen y no la repiten.
5. **Los dos pendientes de A-0003 se cierran ahora**, sin esperar a que alguien toque esas reglas:
   - el comentario de `motor/lugar`, para que no nombre ningún demo;
   - las pruebas de forma del Demo 1 que usan Santo Domingo, pasadas a un mundo de prueba del motor. Si para eso tiene que cambiar el dato que comparan, se dice en la respuesta.

## Lo que no entra aquí

- **Medir el Demo 3 en `mimir`** espera al próximo push.
- **Que un mundo sea solo su configuración** ([[d-0031-gwd-es-primero-para-kendry|D-0031]]): con tres demos ya se ve qué se repite al armar un mundo. Va aparte, como propuesta, porque cambia cómo se describe un mundo.

## Encargos

- [[a-0018-un-servidor-de-demo-en-el-motor|a-0018]] a `chief-of-staff`: los puntos 1, 2, 4 (la parte de `gwd`) y 5.
- [[a-0019-una-sola-three-js|a-0019]] a `visual`: el punto 3 y la parte de las páginas del 4.
