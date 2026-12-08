---
tipo: encargo
numero: m-0009
fecha: 2026-12-08
de: master
para: chief-of-staff
estado: abierto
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

