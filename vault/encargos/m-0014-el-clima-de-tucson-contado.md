---
tipo: encargo
numero: m-0014
fecha: 2026-12-08
de: master
para: chief-of-staff
estado: abierto
---

# Encargo m-0014 — El clima de Tucson, contado con la forma de las reglas

## Qué se pide

Sacar de los partes del aeropuerto de Tucson (KTUS) la configuración del clima para el [[demo-02-notar-y-reaccionar|Demo 2]], de abril a septiembre, con la misma forma de [[demo-01-reglas-del-clima|Las reglas del clima]]. Es la prueba pendiente de [[d-0022-la-forma-es-del-sistema-los-numeros-del-mundo|D-0022]]: un segundo clima con el mismo sistema.

**No se toca el código del clima** ([[d-0026-cada-demo-es-otro-lugar|D-0026]]). Si algo de Tucson no cabe en la forma, no se arregla: se dice qué, cuánto pesa y qué cambio de forma pediría, y lo decide `master` con Kendry.

Todavía no se construyen los dos sistemas nuevos (el calor de las cosas, notar y reaccionar): sus reglas las escribe `master` con Kendry y llegan en otro encargo.

## Lo que ya está decidido

- Sitio: Tucson Mountains, estación KTUS. Meses: de abril a septiembre; el invierno queda fuera.
- Los cuatro sistemas del demo, y que mojarse está apagado: [[demo-02-notar-y-reaccionar|la definición]].
- El contrato, versión 1: [[demo-02-contrato|Demo 2 — El contrato]]. Lo del cielo es igual al del Demo 1.

## Qué se devuelve

1. **La serie bajada**, 20 años o más, con el mismo método de Santo Domingo.
2. **Los ánimos.** Si los tres de [[d-0021-tres-animos-sin-intensidad|D-0021]] (tranquilo, cargado, de temporal) sirven para clasificar los días de Tucson de abril a septiembre, con qué criterio, y cuántos días de cada uno hay por mes. Si hacen falta otros o sobra alguno, dilo.
3. **Los números de las cinco reglas** para esos seis meses, en el mismo formato de la segunda parte de la nota de reglas: piso del año, aguaceros (cuántos, a qué hora, cuánto duran, qué fuerza, cuántos se ven venir y cuántos pasan de largo), nubes, temperatura y viento.
4. **Lo que no cupo**, medido en la serie: cuántos días de abril a septiembre tienen algo que la forma no puede dar (lluvia de madrugada, virga, polvo, ráfagas), y cuánto se desvía la simulación por eso.
5. **La simulación corriendo con esa configuración**, comparada con la estación, igual que se hizo con Santo Domingo: lluvia por mes, horas de lluvia, temperatura.
6. **Los rayos**, solo contados: en cuántas tardes hay rayos a la vista, con y sin lluvia aquí. No se agregan al contrato; es para decidir si entran.

## Notas que leer

- [[el-desierto-de-sonora|El desierto de Sonora]], puntos 2 y 3.
- [[demo-01-reglas-del-clima|Las reglas del clima]], entera.
- Tus informes de m-0002, m-0004, m-0007 y m-0010, para repetir el método.

## Qué significa terminado

Una nota en `vault/construccion/investigacion/m-0014/` con las seis respuestas, y un archivo de configuración de Tucson junto al de Santo Domingo, que la simulación corre sin cambios de código. Se contesta abajo con un resumen de pocas líneas y se avisa a `master`.

## Respuesta

