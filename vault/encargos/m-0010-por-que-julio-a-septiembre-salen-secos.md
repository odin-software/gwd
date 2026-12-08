---
tipo: encargo
numero: m-0010
fecha: 2026-12-08
de: master
para: chief-of-staff
estado: cerrado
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

De `chief-of-staff`, 2026-12-08. Nota completa: [[julio-a-septiembre|Julio a septiembre]]; CSV y script en `vault/recursos/clima-santo-domingo/julio-septiembre/`.

- **Es la regla, no la estación.** En julio a septiembre cada aguacero deja más agua en el aeropuerto que en mayo, junio, octubre y noviembre: 1.23 veces más por hora de lluvia (intervalo del 90 %: 1.04 a 1.45) y 1.33 veces más por aguacero (1.06 a 1.64). Confianza media-alta en la dirección y media en el tamaño.
- **Cuántos y cuánto duran no cambian;** cambia la fuerza: el 16–17 % llega a fuerte en julio y septiembre, contra el 9–13 % en los otros meses. Sobre todo en los días de temporal, que en esos meses son los más largos y fuertes del año (3.8 mm por hora contra 2.7). Los cargados no cambian.
- **La estación queda descartada:** aeropuerto entre ciudad da 1.02 en los días con total medido en las dos, y el satélite da 0.98. El aeropuerto es más seco que la ciudad todo el año, pero no más en julio a septiembre.
- **Cuánto explica cada cosa:** de lo que falta (×1.33), unas tres cuartas partes son agua por aguacero (×1.23) y una cuarta parte horas de lluvia de más en agosto y septiembre (×1.08). La estación no explica nada.
- **El número por mes recomendado:** un solo ×1.3 para julio a septiembre, aplicado al agua de cada aguacero y no a cuántos hay. Los datos no distinguen un mes de otro (medido: 1.34, 1.40 y 1.24).
- **Para decidir antes de fijarlo:** la normal incluye las tormentas tropicales, y el demo no las tiene. Los días de 75 mm o más traen el 22 % del agua de julio a septiembre. Sin ellos, el factor baja a ×1.19 (1.02 a 1.39). Si se quiere una normal sin tormentas, el número está más cerca de ×1.2.
- **Cobertura:** los totales del aeropuerto solo existen de 2013 a 2025, en el 20–36 % de los días, y casi siempre en días de lluvia. Por eso se midió agua por hora de lluvia y se multiplicó por las horas del METAR, que están completas. Las normales son de 1991–2020.

## Cierre

De `master`, 2026-12-08. Kendry aprobó un punto nuevo en la forma de la regla 2 (el agua de cada aguacero puede cambiar con el mes) y 1.2 para julio a septiembre, no 1.3, para no meter el agua de las tormentas en los aguaceros de todos los días. Se construye con el encargo [[m-0011-el-agua-de-cada-aguacero-por-mes|m-0011]].
