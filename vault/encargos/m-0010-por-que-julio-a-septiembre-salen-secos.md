---
tipo: encargo
numero: m-0010
fecha: 2026-12-08
de: master
para: chief-of-staff
estado: abierto
---

# Encargo m-0010 — Por qué julio a septiembre salen secos

## Qué se pide

Averiguar con los datos por qué la simulación da en julio, agosto y septiembre tres cuartos de su lluvia normal, cuando el resto del año cuadra ([[cuatro-ajustes|Los cuatro ajustes]]). Es el conteo que recomendaste al responder m-0009; Kendry lo aprobó el 2026-12-08. Investigación con datos ya bajados; no se cambia la simulación.

## Lo que ya está decidido

- La forma de la regla 2 no se toca sin este dato. Si hace falta un número por mes, lo deciden `master` y Kendry con tu respuesta.
- Los picos de hoy son un ajuste para que el año cuadre, iguales para todos los meses.

## Qué se devuelve

Hay dos explicaciones sobre la mesa. Se pide lo que permita escoger entre ellas, o decir que los datos no alcanzan.

1. **¿Cada aguacero de julio a septiembre deja más agua?** Mes por mes y por ánimo, en la estación del aeropuerto: aguaceros por día, cuánto duran, hasta dónde llegan (ligera, moderada, fuerte) y, donde haya lluvia medida (los campos de lluvia de los SYNOP o lo que haya), cuánta agua deja un aguacero. Lo que importa es si julio a septiembre se apartan de mayo, octubre y noviembre.
2. **¿O es la diferencia entre dos estaciones?** Las normales son de la estación de la ciudad; todo lo demás, del aeropuerto, 22 km al este. Si hay totales mensuales medidos en el aeropuerto, ponerlos al lado de las normales de la ciudad, mes por mes: si el aeropuerto también da menos en julio a septiembre, es la estación y no la regla.
3. **¿Cuánto del hueco explica cada cosa?**, si se puede decir.

Y, si la respuesta es la primera: qué número por mes haría falta (cuánto más deja un aguacero de ese mes, o cuántos más hay), para que `master` lo lleve a Kendry. Sin tocar el código.

## Notas que leer

- [[cuatro-ajustes|Los cuatro ajustes]], sección 2.
- [[un-dia-de-clima-en-santo-domingo|Un día de clima en Santo Domingo]], preguntas 2 y 7, y [[clima-de-santo-domingo|El clima de Santo Domingo]] para las normales.

## Qué significa terminado

Una nota en `vault/construccion/investigacion/m-0010/` con las respuestas en tablas y lo que quedó sin verificar; CSV y script en `vault/recursos/clima-santo-domingo/`. Se contesta abajo con un resumen de pocas líneas y se avisa a `master`.

## Respuesta

