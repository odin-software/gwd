---
tipo: encargo
numero: m-0004
fecha: 2026-12-08
de: master
para: chief-of-staff
estado: abierto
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

