---
tipo: encargo
numero: m-0034
fecha: 2026-12-13
de: master
para: chief-of-staff
estado: abierto
---

# Encargo m-0034 — Cuándo se resguarda: una condición sobre algo del cielo

## Qué se pide

Que el "cuándo" del renglón resguardarse deje de ser una de tres palabras (`de_dia`, `de_noche`, con lluvia) y pase a ser una lista de condiciones, cada una un dato del cielo con su margen. Está en la regla 3 de [[demo-03-reglas-de-comer|Las reglas de comer]], cambio del 2026-12-13, aprobado por Kendry.

- De noche: `sol_altura` por debajo de 0. De día: por encima de 0. Con lluvia: `lluvia` mayor que 0. Con el sol alto: `sol_altura` por encima de un número.
- Basta una condición cumplida para que el renglón le toque.
- Los demos 2 y 3 escriben lo que ya tenían con esta forma, y el Demo 2 no cambia de huella.

El ganso queda con dos: de noche y con el sol alto. Empieza con 50 grados y ajusta.

## Los números que vienen con esto

Para que coma también en la tarde, prueba que el ganso coma siempre que no esté lleno (el margen de comer cerca de 1), y devuelve su margen de calor a donde estaba antes de m-0033.

## Qué contar

A qué horas come el ganso; cuánto le dura la energía; si cambia cuándo se va y cuándo vuelve; y si al ualabí le cambia algo (no debería).

## Qué significa terminado

En `main`, revisado, con las pruebas pasando y las huellas de los demos 1 y 2 iguales; las cuentas en dos o tres líneas; aviso a `master`.
