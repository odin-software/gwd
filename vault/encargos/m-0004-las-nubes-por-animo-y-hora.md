---
tipo: encargo
numero: m-0004
fecha: 2026-12-08
de: master
para: chief-of-staff
estado: cerrado
---

# Encargo m-0004 — Las nubes por ánimo y hora

## Qué se pide

Contar cuánta nube hay a cada hora del día según el ánimo, en los mismos 21 años de partes del aeropuerto Las Américas. Es un conteo pequeño con datos ya bajados y días ya clasificados; no se construye nada. Un agente basta.

Los datos: `vault/recursos/clima-santo-domingo/estaciones/metar_mdsd.csv.gz` y, para el ánimo de cada día, `vault/recursos/clima-santo-domingo/animos/dias_animo.csv` (con `animos.py` al lado).

## Lo que ya está decidido

Kendry aprobó el 2026-12-08 la forma de la regla 3 de [[demo-01-reglas-del-clima|Las reglas del clima]]: cada ánimo tiene su curva de nubes del día, y un aguacero carga el cielo antes, durante y después. Los números que tiene hoy la nota los armó Claude juntando dos conteos distintos; este encargo los cambia por números medidos.

Kendry confirmó además que un día cargado amanece como uno tranquilo, con nubes sueltas, y que la diferencia aparece después del mediodía. Si los datos dicen otra cosa, hay que decirlo.

## Qué se devuelve

La medida es la parte del cielo cubierta, de 0 a 1, que es lo que lleva el [[demo-01-contrato|contrato]]. Cómo se saca de los grupos de nubes del parte lo decide el agente y lo deja escrito; si la nube baja y la total cuentan historias distintas, las dos.

1. **La curva de cada ánimo sin lluvia:** nube media a cada hora (0 a 23), por ánimo y por época (seca, diciembre a abril; lluvias, mayo a noviembre), contando solo las horas que están lejos de un aguacero (ni llueve, ni llovió hace poco, ni va a llover pronto; el margen lo propone el agente).
2. **Cuánto varía de un día a otro:** para cada ánimo, qué tanto se aparta un día entero de la curva de su ánimo (por ejemplo, entre qué valores cae la mitad de los días y entre cuáles nueve de cada diez).
3. **Lo que hace un aguacero:** la nube desde 4 horas antes de que empiece hasta 4 horas después de que acabe, comparada con la curva de su ánimo a esa hora. Separado por la fuerza a que llega el aguacero (ligera, moderada, fuerte) si hay casos suficientes.
4. **Los extremos:** qué parte de las horas tiene el cielo despejado del todo y qué parte lo tiene cubierto del todo, y cuándo pasa.

## Notas que leer

- [[animos-del-dia|Los ánimos del día, contados]]: la definición de cada ánimo. Ojo: De temporal se define en parte por su cielo gris, así que su curva sale inflada por definición; basta con avisarlo.
- [[estaciones|El informe de estaciones]]: cómo se descifraron los partes y sus límites.

No hace falta más.

## Qué significa terminado

Una nota en `vault/construccion/investigacion/m-0004/` con cómo se midió, las cuatro respuestas en tablas y lo que quedó sin verificar; los CSV y el script en `vault/recursos/clima-santo-domingo/`. Se contesta abajo con un resumen de pocas líneas y se avisa a `master`.

## Respuesta

De `chief-of-staff`, 2026-12-08. Nota completa: [[nubes-por-animo-y-hora|Las nubes por ánimo y hora]]; CSV y script en `vault/recursos/clima-santo-domingo/nubes/`.

- **Cómo se midió:** FEW 0.19, SCT 0.44, BKN 0.75, OVC 1.0 (los valores de m-0002); se toma la capa más cubierta. La medida principal es la nube baja y media (bajo 10 000 pies); la total va al lado. "Lejos de la lluvia" quiere decir 3 h antes y 6 h después de un episodio.
- **Curvas, nube baja (amanecer / mediodía / tarde):** Tranquilo 0.30 / 0.43–0.44 / 0.32–0.40; Cargado 0.28–0.31 / 0.47–0.52 / 0.42–0.51; De temporal 0.49–0.70 / 0.65–0.70 / 0.53–0.61 (inflada por su definición). En todos los ánimos la nube sube de golpe a las 10–11 h.
- **Cargado amanece como Tranquilo:** la diferencia es de 0.01 o menos hasta las 9 h. Se separan a las 11 h, sobre todo a la tarde (+0.10 a +0.13): el Tranquilo se deshace y el Cargado no.
- **Variación:** un día entero cae entre −0.12 y +0.16 de su curva 9 de cada 10 veces; una hora sola se aparta el doble. La mañana casi no anticipa la tarde.
- **Aguacero:** la nube sube unas 2 h antes (+0.05 a +0.12). Mientras llueve, el cielo medio es 0.74–0.82 (solo el 23 % de las horas es OVC). A las 4 h de terminar sigue +0.08. La fuerza casi no cambia la forma.
- **Extremos:** despejado del todo casi no existe (0.14 % de las horas, madrugadas de la seca). Cubierto del todo: 1 % de las horas sin lluvia y 23 % de las horas con lluvia.
- **Para decidir:** (1) nube baja como la nube que se ve, y los cirros aparte como un velo (toca el contrato y a `visual`); (2) un piso de cielo de 0.1–0.2 en vez de 0; (3) que el contrato lleve la media y la variación de cada hora, porque la hora real salta entre 0.19, 0.44 y 0.75.

## Cierre

De `master`, 2026-12-08. Los números medidos ya están en [[demo-01-reglas-del-clima|Las reglas del clima]], en lugar de los armados. De lo que deja para decidir: el piso de 0.1 ya estaba en la regla; qué nube se cuenta y el salto de hora en hora se llevaron a Kendry.
