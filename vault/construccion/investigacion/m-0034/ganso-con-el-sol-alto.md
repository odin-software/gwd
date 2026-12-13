---
tipo: construccion
sesion: chief-of-staff
encargo: m-0034
fecha: 2026-12-13
---

# El ganso con el sol alto

Lo contó un subagente de `chief-of-staff` el 2026-12-13 para [[m-0034-cuando-se-resguarda-una-condicion-del-cielo|m-0034]], sobre el commit `59f5417` (la forma nueva de `cuando`, sin cambio de huella) más el cambio de números del ganso. Resumen en [[demo-03-simulacion|La simulación del Demo 3]], sección del 2026-12-13.

## Cómo se contó

- Copias de `config/` con solo dos cosas cambiadas en la clase `ganso`: la altura de la segunda condición de `resguardarse` (`{"dato": "sol_altura", "mas_de": X}`; "sin" quiere decir solo la de noche) y `energia_bajo_de` de su renglón `comer`. El margen de calor se quedó en 40 / 36, que es donde estaba antes de m-0033: m-0033 no lo cambió (el `git log` de `entes.json` tiene un solo commit, `7ebc68b`).
- Cada copia corrió con `cmd/ganso-calor` y `cmd/medir` cinco años (2026-2030), con el mundo nacido el 1 de enero de 2025. Las copias se borraron.
- Desde m-0034, `ganso-calor` cuenta también los pasos resguardado con el sol arriba, las horas comiendo en todos los días (no solo en los de calor) y la energía media por hora. "Horas comiendo" son los pasos de `come` en una mata divididos entre 6 (pasos por hora) y entre los días-ganso en el rincón.
- Mañana: 06-11; mediodía: 11-16; tarde: 16-20. Lluvias: de diciembre a abril; seca: de mayo a noviembre.

## Lo que salió

Horas comiendo por día-ganso en el rincón, lluvias / seca:

| sol alto | comer bajo de | mañana | mediodía | tarde | come en las dos puntas | ganso-1, idas por año | energía mínima |
|---|---|---|---|---|---|---|---|
| sin (antes) | 0.7 | 2.1 / 2.0 | 2.2 / 1.9 | 0.4 / 0.7 | 40 % / 55 % | 0.2 | 0.40 |
| sin | 0.99 | 3.2 / 2.7 | 1.0 / 1.5 | 0.6 / 0.6 | 100 % / 97 % | 0.0 | 0.42 |
| 50 | 0.7 | 2.6 / 2.3 | 0.3 / 0.9 | 1.9 / 1.5 | 68 % / 75 % | 1.2 | 0.40 |
| 45 | 0.99 | 3.0 / 2.6 | 0.1 / 0.7 | 1.7 / 1.4 | 100 % / 98 % | 1.8 | 0.32 |
| **50** | **0.99** | **3.0 / 2.6** | **0.4 / 0.9** | **1.4 / 1.2** | **100 % / 98 %** | **0.6** | **0.40** |
| 55 | 0.99 | 3.1 / 2.6 | 0.7 / 1.2 | 1.0 / 0.9 | 100 % / 97 % | 0.6 | 0.40 |
| 60 | 0.99 | 3.2 / 2.6 | 1.0 / 1.3 | 0.7 / 0.8 | 100 % / 97 % | 0.2 | 0.41 |
| 50 | 0.95 | 3.3 / 2.6 | 0.1 / 0.7 | 1.5 / 1.4 | 100 % / 97 % | 1.0 | 0.38 |

`ganso-2` casi no cambia con ninguno: de 5.8 a 7.4 idas por año y de 82 a 99 días fuera.

## Lo que quiere decir

1. **Hacen falta las dos cosas.** Con solo el sol alto (50 / 0.7) el ganso descansa al mediodía, pero uno de cada tres días no vuelve en la tarde: está por encima de 0.7 y no tiene hambre. Con solo el margen de comer (sin / 0.99) come todo el día, y la tarde se queda corta porque el calor y la noche la cortan como antes.
2. **Con 50° y 0.99 sale el día de dos puntas.** En las lluvias come de 06 a 10, se va a la orilla de 10 a 15, vuelve a comer de 15 a 17 y picotea hasta que se pone el sol (ya lleno, se queda donde está). En la seca el sol pasa de 50° menos rato y el descanso va de 11 a 14. Nadie le puso horario.
3. **El descanso va con la estación.** En Darwin (latitud −12.4°) el sol del mediodía llega a unos 90° hacia noviembre y febrero, a 79° en diciembre y a 54° en junio: es la cuenta de siempre, 90° menos la distancia entre la latitud y la declinación del sol. Por eso en la seca el descanso del mediodía es más corto. Es lo que se espera de una condición sobre el sol.
4. **Por qué 50 y no otro.** Con 45 el ganso grande pierde horas de comer, empieza a irse (1.8 veces por año) y su energía baja a 0.32. Con 55 o 60, el mediodía se vuelve a llenar de comer y la tarde se acorta. Con 0.95 en vez de 0.99 da casi lo mismo; 0.99 es "come siempre que no esté lleno".

## La energía (50 / 0.99)

Por hora, la energía media de los gansos en el rincón baja de noche de 0.98 a 0.90 en las lluvias (de 0.95 a 0.86 en la seca). En la mañana sube a 0.99, en el descanso del mediodía pierde de 0.01 a 0.03, y en la tarde vuelve a 0.99. Por mes, el promedio es de 0.96 de diciembre a mayo y baja a 0.83-0.88 de julio a octubre. El mínimo, 0.40, es el mismo de antes y cae en la seca, cuando solo la mata del agua tiene verde. No hubo un solo día `agotado` en los cinco años.

## Irse y volver

Se siguen yendo en la seca y volviendo con las lluvias. Días fuera por mes, sumados los dos gansos, de junio a noviembre: antes 3.7 / 21.1 / 22.8 / 25.6 / 20.4 / 9.6; ahora 1.9 / 17.8 / 27.7 / 26.7 / 19.1 / 5.8. Por año: se van 5.6 veces (antes 4.4), visitan y se vuelven a ir 2.0 (antes 2.8), visitan y se quedan 4.6 (antes 4.0). `ganso-1` se va 0.6 veces por año (antes 0.2).

## El ualabí

Lo suyo no cambia. Come a las mismas horas, de 19 a 06, y cada hora queda a menos de 0.3 puntos de antes. Su energía por mes también es la de antes, a menos de 0.05; `ualabi-3` sigue bajando a 0.36-0.42 de julio a septiembre. Lo que sí sube son sus pedidos: de 10 a 25 % más en la seca (en agosto, de 282 a 333). Sube igual con solo el cambio de comer (sin / 0.99), porque ahora los dos gansos pasan casi todo el día en las matas, y antes era uno solo. Las cesiones entre ualabíes casi no cambian. Las salidas enteras de `cmd/medir`: [[medir-antes|antes]] y [[medir-despues|después]].

## Salida cruda de `ganso-calor` (50 / 0.99)

```
lluvias (dic-abr): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla / resguardado con el sol arriba; energía media
00    0.0    0.0    0.0  100.0    0.0   0.95
01    0.0    0.0    0.0  100.0    0.0   0.94
02    0.0    0.0    0.0  100.0    0.0   0.93
03    0.0    0.0    0.0  100.0    0.0   0.92
04    0.0    0.0    0.0  100.0    0.0   0.92
05    0.0    0.0    0.0  100.0    0.0   0.91
06   21.5    0.0    0.0   78.1    0.0   0.90
07   98.9    0.0    0.0    0.0    0.0   0.92
08   98.9    0.0    0.0    0.0    0.0   0.96
09   76.1    0.0    0.0    0.0    0.0   0.99
10    7.0    0.0    0.0   67.3   67.3   0.99
11    0.0    0.0    0.0  100.0  100.0   0.98
12    0.0    0.0    0.0  100.0  100.0   0.98
13    0.0    0.0    0.0  100.0  100.0   0.97
14    1.0    0.0    0.0   98.9   98.9   0.96
15   41.7    5.6    5.6   52.6   52.6   0.96
16   83.2    5.6    5.6    0.0    0.0   0.98
17   27.0    0.7    0.9    0.0    0.0   0.99
18   28.2    0.0    0.0    7.1    0.0   0.99
19    1.1    0.0    0.0   85.5    0.0   0.99
20    0.0    0.0    0.0  100.0    0.0   0.98
21    0.0    0.0    0.0  100.0    0.0   0.97
22    0.0    0.0    0.0  100.0    0.0   0.97
23    0.0    0.0    0.0  100.0    0.0   0.96

seca (may-nov): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla / resguardado con el sol arriba; energía media
00    0.0    0.0    0.0  100.0    0.0   0.91
01    0.0    0.0    0.0  100.0    0.0   0.90
02    0.0    0.0    0.0  100.0    0.0   0.89
03    0.0    0.0    0.0  100.0    0.0   0.88
04    0.0    0.0    0.0  100.0    0.0   0.87
05    0.0    0.0    0.0  100.0    0.0   0.87
06   15.1    0.0    0.0   83.6    0.0   0.86
07   68.5    0.0    0.0   19.1    0.0   0.87
08   77.6    0.0    0.0    2.3    0.0   0.90
09   66.9    0.0    0.0    6.4    4.2   0.92
10   30.2    0.0    0.0   40.0   38.6   0.93
11    6.7    0.0    0.0   80.1   79.6   0.93
12    0.0    0.0    0.0  100.0  100.0   0.92
13    0.0    0.0    0.0  100.0  100.0   0.91
14   32.6    2.7    2.7   63.8   63.0   0.91
15   53.3   17.1   17.5   14.0   12.2   0.92
16   52.8   10.7   12.4    1.5    0.0   0.94
17   38.1    2.9    4.3    1.5    0.0   0.95
18   28.2    0.3    1.0   37.2    0.0   0.96
19    0.0    0.0    0.0  100.0    0.0   0.95
20    0.0    0.0    0.0  100.0    0.0   0.94
21    0.0    0.0    0.0  100.0    0.0   0.93
22    0.0    0.0    0.0  100.0    0.0   0.92
23    0.0    0.0    0.0  100.0    0.0   0.92
lluvias: 1514 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 0 %; de esos, come en la mañana y en la tarde: 0 %
  en esos días, horas comiendo: mañana (06-11) 0.0, mediodía (11-16) 0.0, tarde (16-20) 0.0
  todos los días, horas comiendo: mañana (06-11) 3.0, mediodía (11-16) 0.4, tarde (16-20) 1.4; come en las dos puntas: 100 %
seca: 1621 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 1 %; de esos, come en la mañana y en la tarde: 100 %
  en esos días, horas comiendo: mañana (06-11) 3.3, mediodía (11-16) 0.5, tarde (16-20) 1.0
  todos los días, horas comiendo: mañana (06-11) 2.6, mediodía (11-16) 0.9, tarde (16-20) 1.2; come en las dos puntas: 98 %

energía de los gansos por mes (promedio/mínimo): 0.96/0.89 0.96/0.89 0.96/0.89 0.96/0.89 0.96/0.88 0.94/0.46 0.88/0.40 0.85/0.47 0.83/0.41 0.84/0.45 0.92/0.45 0.96/0.80
ganso-1: 0.6 idas por año, 9 días fuera por año
ganso-2: 7.0 idas por año, 90 días fuera por año
```
