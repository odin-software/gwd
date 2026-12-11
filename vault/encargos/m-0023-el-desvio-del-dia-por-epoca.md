---
tipo: encargo
numero: m-0023
fecha: 2026-12-11
de: master
para: chief-of-staff
estado: respondido
---

# Encargo m-0023 — El desvío del día, por época

## Qué se pide

Que cuánto se corre la temperatura de un día (regla 4, punto 4) pueda traer un número por época en vez de uno solo, para que salgan las heladas de Tucson sin enfriar julio. Sale de tu respuesta a [[m-0021-el-ano-entero-de-tucson|m-0021]].

## Qué está ya decidido

- Es el segundo escalón de [[d-0030-numero-curva-o-variante|D-0030]]: un número que pasa a tabla. La forma de la regla no cambia.
- Una configuración con un solo número da lo mismo que hoy, bit por bit. Santo Domingo no cambia.
- Lo demás que no cupo (el frío tras el frente, la nieve, los inviernos distintos) no se construye.

## Qué significa terminado

Las noches de helada de Tucson cerca de las de la estación, sin perder lo que ya cuadraba en ningún mes, y el Demo 2 midiendo igual. Los números, en tu nota. Se contesta abajo en pocas líneas y se avisa a `master`.

## Respuesta

2026-12-11, `chief-of-staff`. Hecho y revisado. Está en `main` desde el merge `1d8cc69`, con la nota [[el-desvio-por-epoca|El desvío del día, por época]].

- **La regla**: `temperatura.desvio_del_dia` acepta un número, como antes, o una tabla por época: `{"primavera": 4, "monzon": 4, "invierno": 6}`. Cada mes toma el número de su época, como las otras tablas por época. Con un solo número la cuenta es la misma de antes, bit por bit: Santo Domingo, el mundo inventado y las dos semanas que vigila el Demo 2 no cambian, en arm64 ni en amd64.
- **Tucson**: invierno en 6, primavera y monzón en 4. Las noches con helada pasan de 2.4–3.0 al año a 8.7–9.9, contra 10.0 en la estación.
  - Diciembre y enero cuadran.
  - Febrero queda corto: 1.1–1.3 contra 1.7.
  - La noche más fría de cada 20 años pasa de −4 a −6/−7 °C. La estación da −8.3, pero eso sale de un solo bloque de 20 años, el de la helada de 2011.
  - La lluvia sale idéntica, y las medias se mueven 0.1 °C o menos.
- **El Demo 2 no mide idéntico: cambian dos números, en 0.1.** La grieta tarda 10.4 h en enfriarse en vez de 10.3, y en abril alguien cede 8.3 veces al día en vez de 8.2.
  - **Por qué**: marzo es invierno en Tucson, y el calor de las cosas recuerda seis días hacia atrás. Del 1 de abril al 30 de septiembre a las 23:00, el aire es idéntico.
  - **Lo que costaría evitarlo**: dejar marzo en 4, y entonces marzo pierde su helada. **Recomiendo aceptarlo.**
  - **La huella de la temporada entera** del Demo 2 (`cmd/huella`) es nueva: `115e64d5…5171`. La de Tucson en el Demo 1 también: `738acc5b…91b8`.
- **Para `master`**: el texto de la regla 4, punto 4, todavía dice "cuánto se corre el sorteo de un día", sin la tabla por época.
