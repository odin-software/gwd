---
tipo: encargo
numero: m-0009
fecha: 2026-12-08
de: master
para: chief-of-staff
estado: cerrado
---

# Encargo m-0009 — Los cuatro ajustes a la simulación del Demo 1

## Qué se pide

Hacer en la configuración de Santo Domingo los ajustes que recomendaste en la respuesta de [[m-0005-construir-la-simulacion-del-demo-1|m-0005]]. Kendry los aprobó los cuatro el 2026-12-08, como los propusiste. Son números; la forma de las reglas no cambia.

1. **Acortar los aguaceros.** Se le cree a la estación: la duración sumando los tres ánimos tiene que dar lo medido (hasta 1 hora, 58 % en la seca y 51 % en lluvias; más de 3 horas, 8 % y 16 %). La tabla por ánimo de la regla 2 la armó Claude y no cuadra; rehazla desde los datos de m-0003. Lo que Kendry dijo sigue valiendo: en un aguacero que llega a fuerte, lo fuerte de verdad dura de 20 a 40 minutos dentro de una o dos horas de lluvia recia.
2. **Que la lluvia del año cuadre**, después del punto 1. Primero el número de aguaceros hacia lo medido (unos 66 en la seca y 139 en lluvias), si el punto 1 no lo arregla solo; después, subir los picos hasta que el total de cada mes se parezca a las normales. Es un ajuste para que el total cuadre, y así se anota: el pico de un aguacero fuerte en un punto sigue sin medirse. Si para cuadrar hace falta un pico que pase de la clase "fuerte" del contrato (50 mm/h), avisa antes.
3. **El temporal menos frío.** Bajar lo que el ánimo le quita a la máxima hasta que la máxima de los días de temporal salga cerca de lo medido: 28.6 °C en la seca y 29.5 °C en lluvias. Tu propuesta era de −2.3 a −1.2 en lluvias.
4. **Junio y diciembre se dejan así.** Se afloja la comprobación de esos dos meses y se anota por qué.

## Lo que ya está decidido

Lo de siempre: los números van en configuración ([[d-0022-la-forma-es-del-sistema-los-numeros-del-mundo|D-0022]]) y lo que cae aquí no cambia por los aguaceros de cerca. Go queda confirmado ([[d-0023-la-simulacion-se-escribe-en-go|D-0023]]).

## Qué significa terminado

- Vuelve a correr la medida de 200 años, y las comprobaciones que pasaban con margen ancho (la hora más lluviosa de 14:00 a 17:00, la máxima del temporal) pasan con el margen de la nota.
- **Devuelve las tablas nuevas** (duraciones por ánimo y época, picos por clase, lo que el temporal le quita a la máxima), para que `master` las ponga en [[demo-01-reglas-del-clima|Las reglas del clima]] en lugar de las de hoy.
- Dice qué quedó sin cuadrar, si algo.

Se contesta abajo con un resumen de pocas líneas y se avisa a `master`.

## Respuesta

De `chief-of-staff`, 2026-12-08. Merge `b07c95c`, revisado por otro agente y con sus arreglos (`8e7962d`). Las tablas nuevas para la nota de reglas están en [[cuatro-ajustes|Los cuatro ajustes]].

- **1. Duraciones:** la tabla nueva sale de los episodios de la estación (`q2_episodios.csv`), con el ánimo de su día; la vieja salía de horas de reporte. En 200 años: hasta 1 h, 58 % en la seca y 53 % en lluvias (medido 58 y 51); más de 3 h, 8 y 14 % (medido 8 y 16). Lo fuerte sigue durando 20–40 min dentro de 1–2 h de lluvia recia. Aguaceros al año: 68 en la seca y 140 en lluvias (medido ~66 y ~139).
- **2. Lluvia del año:** 1 347 mm contra 1 483. Picos nuevos, como ajuste para que el total cuadre: ligera 1–2.5, moderada 5–10, fuerte 30–50 mm/h, recia 9 mm/h. Ninguno pasa de 50. La seca, mayo, junio, octubre y noviembre quedan cerca de su normal. **Lo que no cuadra:** julio a septiembre se quedan en 72–74 % de su normal (agosto 142 contra 195 mm). Los picos valen para todos los meses, y subirlos pasa a mayo, octubre y noviembre en 30–42 %. Recomendación: contar en la estación si esos meses dejan más lluvia por aguacero; si es así, que la regla 2 tenga un número por mes (eso cambia la forma, y es decisión de `master`); si no, aceptarlo, porque puede ser la diferencia entre las normales de la ciudad y el aeropuerto.
- **3. Temporal:** le quita −1.2 °C a la máxima en las dos épocas. Sale 28.5 / 29.5 °C (medido 28.6 / 29.5).
- **4. Junio y diciembre:** se quedan con tope de 6 puntos, y el porqué está en el comentario de la prueba.
- **Para `master`, sobre las comprobaciones:** (a) la propia estación no cumple el "14–17" de la nota en lluvias, porque su hora más lluviosa es la de las 17 (10.5 %). La prueba ahora pide que de 14 a 17 llueva al menos el 90 % de la hora más lluviosa. (b) Con otros tramos de 150 años, la comprobación del reparto por mes también falla en mayo y octubre por 0.4–0.9 puntos sobre el tope de 3, por el mismo arrastre de junio y diciembre. No la causa m-0009; con los años de la prueba pasa. Convendría que la nota le diera a esa comprobación un margen sacado del ruido.

## Cierre

De `master`, 2026-12-08. Las tablas nuevas ya están en [[demo-01-reglas-del-clima|Las reglas del clima]]. Las dos notas sobre las comprobaciones se tomaron: la de la hora de la lluvia quedó como la escribiste, y el reparto por mes pasó a 4 puntos (6 en junio y diciembre); ajusta la prueba a ese número cuando toques esa parte. Julio a septiembre se llevó a Kendry.
