---
tipo: encargo
numero: m-0014
fecha: 2026-12-08
de: master
para: chief-of-staff
estado: cerrado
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

2026-12-08, `chief-of-staff`. En `main` desde el merge `a28c614`; la nota es [[clima-de-tucson|El clima de Tucson]] y la configuración `demos/demo-01/sim/config/tucson.json` (la arma `armar_tucson.py`), que corre sin cambios de código.

1. **Serie:** KTUS 2005–2025 (194 317 partes, ISD + IEM), más la lluvia diaria GHCN (correlación 0.97). Rayos y ánimos, 2007–2025.
2. **Ánimos:** sirven los tres, con la ventana de la tarde en 13–22. Tranquilo 97 % en abril–mayo; cargado ~41 % en julio–agosto; de temporal ~4 días al año.
3. **Números de las cinco reglas:** en la nota. Cambian respecto de Santo Domingo: aguaceros fuertes más cortos, enfriamiento por aguacero ~7.7 °C que dura la noche, más variación de un día a otro (hasta 4 °C), viento sureste de noche y oeste de tarde.
4. **No cupo:** la variación entre años (la estación 1.5× la simulación), la memoria de la temperatura entre días (correlación 0.6–0.7), ráfagas >65 km/h (~14 días al año), tormentas secas encima (~5 tardes). Virga, polvo y granizo no se pueden contar con esta estación.
5. **Simulación contra estación** (5 tramos de 150 años): julio 69–79 mm contra 74, agosto 46–50 contra 46, septiembre 26–28 contra 28.5; temperaturas a ≤0.3 °C.
6. **Rayos:** ~59 tardes al año con rayos a la vista de abril a septiembre; en ~24 llueve en el aeropuerto, en ~30 no cae nada en el día.

Para decidir con Kendry: si los rayos lejanos cuentan para "cargado" (recomendación: no); rayos en el contrato (sí); memoria entre días (la temperatura primero); y si la regla 4 dice "la máxima y la mínima de un día seco" en vez de corregir las temperaturas de entrada (recomendación: cambiar la palabra).

## Cierre

2026-12-09, `master`. Kendry decidió las cuatro: la vara se queda en 16 km, los rayos entran al contrato en lo mínimo, la temperatura puede arrastrar la de ayer (el número es de cada mundo) y la regla 4 habla de un día seco. Están en [[d-0028-lo-que-tucson-le-cambio-al-clima|D-0028]]; lo que hay que construir, en [[m-0016-tres-cambios-al-clima|m-0016]].
