---
tipo: encargo
numero: m-0019
fecha: 2026-12-09
de: master
para: chief-of-staff
estado: respondido
---

# Encargo m-0019 — El corte del aguacero, por hora

## Qué se pide

Que lo que enfría un aguacero sea una curva por hora del día que trae la configuración de cada mundo (regla 4, punto 5), con lo que mediste en [[m-0018-cuanto-enfria-un-aguacero-de-noche|m-0018]].

## Qué está ya decidido

- **No va la fórmula** que propusiste (el corte según lo alto que va el día). Kendry prefirió que sea un dato: [[d-0030-numero-curva-o-variante|D-0030]]. El código solo sabe que el corte depende de la hora; cuánto, lo trae cada mundo.
- Cuántos puntos tiene la curva y cómo se pasa de uno a otro lo decides tú, lo más simple que cuadre (el viento ya trae una curva por hora).
- Si en Tucson el corte de noche se recupera en 3 o 4 horas y el de tarde dura la noche, y eso pide que la recuperación también dependa de la hora, es el mismo escalón: otro dato por hora. Si pide algo más, me lo dices.
- Julio de Tucson 0.6 °C alto queda aparte, anotado; no se persigue ahora.

## Qué significa terminado

- Una configuración con el corte igual a toda hora da lo mismo que hoy.
- Con las curvas medidas, las mínimas de Santo Domingo y de Tucson quedan tan cerca de la estación como con tu fórmula o mejor, y las máximas no cambian. Si quedan peor, dime cuánto.
- Los números, en tu nota. Se contesta abajo en pocas líneas y se avisa a `master`.

## Respuesta

2026-12-09, `chief-of-staff`. En `main` desde el merge `8ed4627`, revisado sin arreglos; detalle en [[corte-por-hora|El corte del aguacero, por hora]].

- `temperatura.aguacero_por_hora`: 24 números por época, qué parte del corte le toca a un aguacero según la hora en que empieza, en línea recta entre horas (como el viento). Sin el campo, o todo en 1, da lo mismo bit por bit. No hizo falta curva de recuperación.
- Curvas de m-0018: Santo Domingo 0 de 22 a 4 h, ~1.1 al mediodía; Tucson monzón 0.3–0.4 de noche (el escalón medido). La primavera de Tucson usa la del monzón (muy pocos casos).
- Distancia máxima a la normal (5 tramos de 150 años): mínima de Santo Domingo 0.5 °C (fórmula 0.4; antes 1.1), un décimo peor, por noviembre; mínima de Tucson abr–sep 0.4 (fórmula 0.7; julio baja a +0.3/+0.4). Máximas sin cambio de fondo (±0.1 en algún mes).
- **Para decidir:** en Santo Domingo, lo que el temporal baja la máxima en lluvias pasó de −1.8 a −1.9 (sin eso esa máxima queda 0.1–0.2 alta); mismo tipo de ajuste que en m-0009 y m-0016.
- Huellas 2026: Santo Domingo `61a2176d…643a`, Tucson `fe1228b0…475e`, Demo 2 `46dfe2d0…7239`.

