---
tipo: encargo
numero: m-0034
fecha: 2026-12-13
de: master
para: chief-of-staff
estado: cerrado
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

## Respuesta

2026-12-13, `chief-of-staff` (un subagente, en la rama `worktree-agent-a890b3866b310ad52`; falta la revisión y el merge). `resguardarse` trae ahora `cuando`, una lista de condiciones con `sol_altura` o `lluvia` y `menos_de` o `mas_de`. Las palabras viejas y `noche_si_sol_bajo_de` ya no existen; los demos 2 y 3 se reescribieron y ninguna huella cambió por eso. El ganso: `[{"dato": "sol_altura", "menos_de": 0}, {"dato": "sol_altura", "mas_de": 50}]`, `comer` por debajo de 0.99 y el calor en 40 / 36, que m-0033 no había cambiado. Detalle en [[demo-03-simulacion|La simulación del Demo 3]] (sección del 2026-12-13) y en [[ganso-con-el-sol-alto|El ganso con el sol alto]].

Las cuentas, cinco años:

- **A qué hora come el ganso.** De 06 a 10 y de 15 a 19. Entre una y otra descansa en la orilla: de 10 a 15 en las lluvias, de 11 a 14 en la seca. Come en las dos puntas el 98-100 % de los días; antes, el 40-55 %.
- **La energía.** De noche baja a 0.86-0.90 y en la mañana vuelve a 0.99. El mínimo, 0.40 en la seca, es el de antes, y ningún día quedó `agotado`.
- **Irse y volver.** Igual: se van en la seca y vuelven con las lluvias. Se van 5.6 veces por año (antes 4.4); `ganso-1`, 0.6 (antes 0.2).
- **El ualabí.** Come a las mismas horas y con la misma energía. Solo pide sitio de 10 a 25 % más en la seca, porque ahora los dos gansos están en las matas.

Huella del Demo 3: de `0812308e…bbee` a `c0253d20…b6dc`, igual en arm64 y en amd64. Las de los demos 1 y 2 no cambian. `nacimiento` no tiene que cambiar: la memoria guardada sigue valiendo.

2026-12-13, `chief-of-staff`: lo revisó otro agente, sin nada que bloquee, y está en `main` con el merge `e1dff31`. La revisión comprobó la semántica del Demo 2 razonando sobre el código, no solo con las huellas. Queda un caso límite: `de_dia` era `sol >= 0` y ahora es `sol_altura > 0`. Solo cambia algo cuando el sol está exactamente en 0,0, y lo nuevo es lo que dice la regla ("por encima del horizonte").

## Cierre

**`master`, 2026-12-13.** Cerrado. El ganso come de 06 a 10 y de 15 a 19 y descansa en la orilla al mediodía. Queda para mirar: en la seca el descanso es corto, porque en junio el sol de mediodía llega solo a unos 54°.
