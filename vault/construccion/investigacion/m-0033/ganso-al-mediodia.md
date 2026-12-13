---
tipo: construccion
sesion: chief-of-staff
encargo: m-0033
fecha: 2026-12-12
---

# El ganso al mediodía, con un número

Lo contó un subagente de `chief-of-staff` el 2026-12-12 para [[m-0033-el-area-al-lugar-y-el-ganso-al-mediodia|m-0033]], punto 2, sobre el commit `162a4d2` (el área ya en el lugar; la huella del Demo 3 sin cambios). Resumen en [[demo-03-simulacion|La simulación del Demo 3]], sección del 2026-12-12 (m-0033).

## Cómo se contó

- Se cambió solo el renglón `no_pasarse_de_calor` de la clase `ganso` (`empieza_a` y `baja_hasta`) en copias de `entes.json`, sin tocar la forma ni nada más. Cada copia corrió con `go run ./cmd/ganso-calor -demo <copia>/demo.json -nace 2025 -desde 2026 -hasta 2030`: cinco años, con el mundo nacido el 1 de enero de 2025. Las copias se borraron; `config/entes.json` quedó como estaba (40 / 36).
- `cmd/ganso-calor` cuenta solo a los gansos, y solo los pasos en que están en el rincón. "Comiendo" es `hace = come` en una mata. El ganso que come alterna pasos de `come` y de descanso, así que un 50 % ya es comer toda esa hora.
- **Días con calor:** días-ganso enteros en el rincón con al menos una hora mandado por `no_pasarse_de_calor` entre las 11 y las 16. "Come en las dos puntas" quiere decir que ese día comió algo entre las 06 y las 11 y algo entre las 16 y las 20.
- Temporadas: lluvias de diciembre a abril; seca de mayo a noviembre.

## Lo que salió

Horas comiendo por día en los días con calor. La mañana va de 06 a 11 (cinco horas), el mediodía de 11 a 16 (cinco) y la tarde de 16 a 20 (cuatro, pero hacia las 18:40 ya se resguarda en la orilla). En cada celda doble, lluvias / seca.

| empieza_a / baja_hasta | días con calor | mañana | mediodía | tarde | idas por año de ganso-1 | energía de los gansos, mínimo |
|---|---|---|---|---|---|---|
| 40 / 36 (hoy) | 12 % / 20 % | 4.0 / 3.2 | 3.4 / 2.7 | 1.9 / 1.6 | 0.2 | 0.40 |
| 38 / 36 | 20 % / 31 % | 4.1 / 3.1 | 3.1 / 2.5 | 2.0 / 1.5 | 0.4 | 0.40 |
| 37 / 35 | 27 % / 43 % | 4.0 / 3.0 | 2.8 / 2.3 | 1.9 / 1.4 | 0.6 | 0.41 |
| 36 / 34 | 35 % / 54 % | 4.0 / 3.0 | 2.3 / 2.0 | 1.8 / 1.2 | 1.2 | 0.41 |
| 35 / 34 | 40 % / 63 % | 4.0 / 2.8 | 2.2 / 2.0 | 1.7 / 1.1 | 2.0 | 0.40 |
| 34 / 33 | 51 % / 74 % | 3.9 / 2.8 | 1.7 / 1.7 | 1.3 / 0.9 | 2.8 | 0.36 |
| 33 / 32 | 67 % / 83 % | 3.7 / 2.9 | 1.2 / 1.5 | 1.0 / 0.8 | 5.0 | 0.18 |
| 36 / 32 | 57 % / 70 % | 3.5 / 3.0 | 1.4 / 1.5 | 0.9 / 0.7 | 3.2 | 0.37 |

`ganso-2` no cambia con ninguno: de 6 a 7 idas por año y de 89 a 99 días fuera.

## Lo que quiere decir

1. **El sol alto sí lo saca de la mata**, desde el primer número que se baja: con 38 / 36 pasa parte del mediodía a la sombra casi uno de cada tres días de la seca. Va a `sombra` y no a la `orilla`, porque `no_pasarse_de_calor` escoge la cosa más fresca, y la sombra (suelo sin sol) es más fresca que la orilla (`suma_sol_lleno` 8).
2. **Pero no vuelve a comer al atardecer.** Con ningún número la tarde le gana al mediodía por hora. Lo que sale es mucho en la mañana, menos al mediodía, y la tarde igual o menos. Hay tres razones, y las tres son de forma:
   - **La tarde de Darwin es más caliente que la mañana.** En la sombra el cuerpo baja solo hasta la temperatura del aire, que de 15 a 17 está en 32-34 °C. En el pasto, con el sol por encima de 30°, vuelve a subir en minutos. El ganso sale de la sombra entre las 16 y las 18, y a eso de las 18:40 el renglón de la noche lo manda a la orilla: le queda poco más de una hora.
   - **La noche manda antes que el calor** (es el primer renglón de su lista): el atardecer se corta cuando se pone el sol, no cuando el ganso termina de comer.
   - **Comer va por energía, no por hora.** Con 0.025 kg/h y 8.5 MJ/kg, subir de 0.7 a 1 le toma unas nueve horas de comer seguido. El ganso está casi siempre en "comer", y no hay un hambre de la tarde que lo devuelva a la mata.
3. **Bajarlo más empeora las cosas sin dar la tarde.** Con `baja_hasta` por debajo del aire de la tarde (33 o 32), se queda en la sombra hasta casi la noche y come menos. Entonces `ganso-1`, que antes casi nunca se iba, se va de 3 a 5 veces por año; con 33 / 32 su energía baja a 0.18 en noviembre.

**Conclusión:** con un número sale "come en la mañana y se resguarda del sol alto", pero no "come otra vez al atardecer". Los números que menos cambian y ya muestran lo primero son 37 / 35 o 36 / 34. Como ninguno da las dos puntas, `config/entes.json` se queda en 40 / 36 y la huella no cambia. No se agregó forma.

## Salidas crudas

### empieza_a / baja_hasta = 40-36

```
config/demo.json con este margen, 2026-2030

lluvias (dic-abr): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla
00    0.0    0.0    0.0  100.0
01    0.0    0.0    0.0  100.0
02    0.0    0.0    0.0  100.0
03    0.0    0.0    0.0  100.0
04    0.0    0.0    0.0  100.0
05    0.0    0.0    0.0  100.0
06   10.6    0.0    0.0   88.9
07   51.0    0.0    0.0   48.1
08   51.0    0.0    0.0   48.0
09   50.9    0.0    0.0   48.0
10   49.7    0.0    0.0   48.0
11   48.2    0.7    0.7   48.0
12   45.3    3.8    4.5   48.0
13   42.5    6.4    7.8   48.0
14   41.6    7.2    9.1   47.9
15   41.9    5.9    8.1   47.5
16   23.0    2.8    5.6   47.5
17   11.7    0.3    3.2   47.5
18    5.2    0.0    2.4   51.4
19    0.2    0.0    0.1   92.6
20    0.0    0.0    0.0  100.0
21    0.0    0.0    0.0  100.0
22    0.0    0.0    0.0  100.0
23    0.0    0.0    0.0  100.0

seca (may-nov): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla
00    0.0    0.0    0.0  100.0
01    0.0    0.0    0.0  100.0
02    0.0    0.0    0.0  100.0
03    0.0    0.0    0.0  100.0
04    0.0    0.0    0.0  100.0
05    0.0    0.0    0.0  100.0
06    8.8    0.0    0.0   90.2
07   42.9    0.0    0.0   46.8
08   50.0    0.0    0.0   34.2
09   49.8    0.0    0.0   34.0
10   47.6    0.2    0.2   34.0
11   43.9    2.8    3.1   33.9
12   40.5    6.6    8.7   33.5
13   36.9   11.3   16.1   32.7
14   35.7   13.3   20.8   31.3
15   35.4   11.5   20.6   30.5
16   33.4    6.6   16.5   30.2
17   26.5    1.9   12.3   30.1
18   14.8    0.2    7.8   55.1
19    0.0    0.0    0.0  100.0
20    0.0    0.0    0.0  100.0
21    0.0    0.0    0.0  100.0
22    0.0    0.0    0.0  100.0
23    0.0    0.0    0.0  100.0
lluvias: 1514 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 12 %; de esos, come en la mañana y en la tarde: 98 %
  en esos días, horas comiendo: mañana (06-11) 4.0, mediodía (11-16) 3.4, tarde (16-20) 1.9
seca: 1604 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 20 %; de esos, come en la mañana y en la tarde: 94 %
  en esos días, horas comiendo: mañana (06-11) 3.2, mediodía (11-16) 2.7, tarde (16-20) 1.6

energía de los gansos por mes (promedio/mínimo): 0.84/0.62 0.84/0.67 0.84/0.62 0.84/0.63 0.84/0.63 0.84/0.49 0.82/0.40 0.81/0.43 0.81/0.41 0.82/0.49 0.83/0.50 0.85/0.63
ganso-1: 0.2 idas por año, 4 días fuera por año
ganso-2: 7.0 idas por año, 99 días fuera por año
```

### empieza_a / baja_hasta = 38-36

```
config/demo.json con este margen, 2026-2030

lluvias (dic-abr): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla
00    0.0    0.0    0.0  100.0
01    0.0    0.0    0.0  100.0
02    0.0    0.0    0.0  100.0
03    0.0    0.0    0.0  100.0
04    0.0    0.0    0.0  100.0
05    0.0    0.0    0.0  100.0
06   10.8    0.0    0.0   89.1
07   53.8    0.0    0.0   45.8
08   53.9    0.0    0.0   45.6
09   53.6    0.0    0.0   45.6
10   50.7    0.2    0.3   45.6
11   46.2    2.7    3.6   45.6
12   40.0    7.8   10.9   45.6
13   36.7   11.4   17.5   43.8
14   35.2   12.7   22.4   40.7
15   35.3   10.8   23.4   38.5
16   26.7    6.8   20.4   38.2
17   20.0    1.9   15.8   38.2
18   11.5    0.1   12.5   43.1
19    0.7    0.0    1.3   91.6
20    0.0    0.0    0.0  100.0
21    0.0    0.0    0.0  100.0
22    0.0    0.0    0.0  100.0
23    0.0    0.0    0.0  100.0

seca (may-nov): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla
00    0.0    0.0    0.0  100.0
01    0.0    0.0    0.0  100.0
02    0.0    0.0    0.0  100.0
03    0.0    0.0    0.0  100.0
04    0.0    0.0    0.0  100.0
05    0.0    0.0    0.0  100.0
06    9.5    0.0    0.0   89.3
07   45.0    0.0    0.0   43.3
08   51.9    0.0    0.0   30.6
09   52.1    0.0    0.0   30.5
10   49.0    1.2    1.4   30.4
11   43.3    6.1    7.8   30.2
12   37.2   12.4   17.8   28.9
13   32.9   18.1   29.9   26.0
14   30.5   20.8   37.2   23.1
15   31.1   19.0   38.0   21.5
16   31.5   13.6   33.7   21.3
17   31.6    4.7   25.5   21.3
18   18.9    0.6   15.2   49.2
19    0.0    0.0    0.0  100.0
20    0.0    0.0    0.0  100.0
21    0.0    0.0    0.0  100.0
22    0.0    0.0    0.0  100.0
23    0.0    0.0    0.0  100.0
lluvias: 1514 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 20 %; de esos, come en la mañana y en la tarde: 98 %
  en esos días, horas comiendo: mañana (06-11) 4.1, mediodía (11-16) 3.1, tarde (16-20) 2.0
seca: 1607 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 31 %; de esos, come en la mañana y en la tarde: 94 %
  en esos días, horas comiendo: mañana (06-11) 3.1, mediodía (11-16) 2.5, tarde (16-20) 1.5

energía de los gansos por mes (promedio/mínimo): 0.84/0.63 0.84/0.63 0.84/0.63 0.84/0.63 0.84/0.63 0.84/0.48 0.81/0.45 0.81/0.40 0.81/0.49 0.82/0.44 0.84/0.46 0.84/0.62
ganso-1: 0.4 idas por año, 7 días fuera por año
ganso-2: 6.4 idas por año, 96 días fuera por año
```

### empieza_a / baja_hasta = 37-35

```
config/demo.json con este margen, 2026-2030

lluvias (dic-abr): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla
00    0.0    0.0    0.0  100.0
01    0.0    0.0    0.0  100.0
02    0.0    0.0    0.0  100.0
03    0.0    0.0    0.0  100.0
04    0.0    0.0    0.0  100.0
05    0.0    0.0    0.0  100.0
06   11.5    0.0    0.0   88.1
07   56.5    0.0    0.0   42.6
08   56.6    0.0    0.0   42.4
09   56.3    0.0    0.0   42.4
10   52.9    0.8    0.8   42.4
11   45.0    5.8    6.6   42.4
12   37.1   12.5   17.3   41.3
13   32.5   16.7   28.1   36.8
14   29.8   17.8   36.5   31.7
15   29.4   15.9   38.4   29.7
16   24.6   12.0   35.6   29.4
17   22.5    5.1   29.5   29.4
18   17.3    0.4   22.7   34.9
19    1.6    0.0    2.9   90.5
20    0.0    0.0    0.0  100.0
21    0.0    0.0    0.0  100.0
22    0.0    0.0    0.0  100.0
23    0.0    0.0    0.0  100.0

seca (may-nov): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla
00    0.0    0.0    0.0  100.0
01    0.0    0.0    0.0  100.0
02    0.0    0.0    0.0  100.0
03    0.0    0.0    0.0  100.0
04    0.0    0.0    0.0  100.0
05    0.0    0.0    0.0  100.0
06    9.9    0.0    0.0   89.1
07   47.4    0.0    0.0   41.7
08   54.8    0.0    0.0   28.6
09   54.6    0.1    0.1   28.5
10   50.6    2.6    2.9   28.2
11   42.6    9.1   11.7   27.4
12   35.3   18.2   25.6   24.9
13   30.1   25.2   39.0   21.3
14   28.2   28.0   47.2   17.6
15   27.6   27.6   50.2   15.1
16   29.3   21.8   46.1   14.8
17   32.7   10.5   35.8   14.7
18   21.9    2.2   19.4   45.0
19    0.0    0.0    0.0  100.0
20    0.0    0.0    0.0  100.0
21    0.0    0.0    0.0  100.0
22    0.0    0.0    0.0  100.0
23    0.0    0.0    0.0  100.0
lluvias: 1514 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 27 %; de esos, come en la mañana y en la tarde: 96 %
  en esos días, horas comiendo: mañana (06-11) 4.0, mediodía (11-16) 2.8, tarde (16-20) 1.9
seca: 1576 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 43 %; de esos, come en la mañana y en la tarde: 90 %
  en esos días, horas comiendo: mañana (06-11) 3.0, mediodía (11-16) 2.3, tarde (16-20) 1.4

energía de los gansos por mes (promedio/mínimo): 0.84/0.62 0.84/0.62 0.84/0.63 0.84/0.63 0.84/0.62 0.84/0.49 0.81/0.43 0.80/0.42 0.80/0.41 0.81/0.47 0.83/0.49 0.84/0.62
ganso-1: 0.6 idas por año, 10 días fuera por año
ganso-2: 6.8 idas por año, 98 días fuera por año
```

### empieza_a / baja_hasta = 36-34

```
config/demo.json con este margen, 2026-2030

lluvias (dic-abr): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla
00    0.0    0.0    0.0  100.0
01    0.0    0.0    0.0  100.0
02    0.0    0.0    0.0  100.0
03    0.0    0.0    0.0  100.0
04    0.0    0.0    0.0  100.0
05    0.0    0.0    0.0  100.0
06   12.7    0.0    0.0   86.9
07   61.4    0.0    0.0   37.5
08   61.6    0.0    0.0   37.4
09   60.5    0.0    0.0   37.4
10   54.3    2.2    2.4   37.4
11   42.2   10.4   12.9   37.3
12   31.9   19.6   28.2   34.6
13   27.1   23.8   41.1   28.5
14   23.6   25.6   49.9   23.8
15   23.0   24.7   52.5   21.5
16   22.6   19.9   49.3   20.8
17   25.9   11.2   41.2   20.8
18   24.8    2.1   29.8   27.0
19    3.0    0.0    4.0   89.2
20    0.0    0.0    0.0  100.0
21    0.0    0.0    0.0  100.0
22    0.0    0.0    0.0  100.0
23    0.0    0.0    0.0  100.0

seca (may-nov): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla
00    0.0    0.0    0.0  100.0
01    0.0    0.0    0.0  100.0
02    0.0    0.0    0.0  100.0
03    0.0    0.0    0.0  100.0
04    0.0    0.0    0.0  100.0
05    0.0    0.0    0.0  100.0
06   10.7    0.0    0.0   88.0
07   50.6    0.0    0.0   38.3
08   58.3    0.0    0.0   24.1
09   58.2    0.3    0.3   24.1
10   53.2    5.1    5.5   23.8
11   44.4   14.5   16.5   23.3
12   34.0   26.3   33.2   20.9
13   27.6   33.9   48.4   16.9
14   23.9   37.3   57.6   13.4
15   23.2   37.2   60.5   11.0
16   24.9   32.4   57.1   10.6
17   31.5   19.6   45.0   10.6
18   24.1    6.0   22.4   42.8
19    0.0    0.0    0.0  100.0
20    0.0    0.0    0.0  100.0
21    0.0    0.0    0.0  100.0
22    0.0    0.0    0.0  100.0
23    0.0    0.0    0.0  100.0
lluvias: 1514 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 35 %; de esos, come en la mañana y en la tarde: 92 %
  en esos días, horas comiendo: mañana (06-11) 4.0, mediodía (11-16) 2.3, tarde (16-20) 1.8
seca: 1559 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 54 %; de esos, come en la mañana y en la tarde: 87 %
  en esos días, horas comiendo: mañana (06-11) 3.0, mediodía (11-16) 2.0, tarde (16-20) 1.2

energía de los gansos por mes (promedio/mínimo): 0.84/0.62 0.84/0.62 0.84/0.63 0.84/0.63 0.84/0.63 0.83/0.49 0.81/0.47 0.79/0.45 0.79/0.41 0.80/0.45 0.81/0.42 0.84/0.61
ganso-1: 1.2 idas por año, 18 días fuera por año
ganso-2: 6.6 idas por año, 95 días fuera por año
```

### empieza_a / baja_hasta = 35-34

```
config/demo.json con este margen, 2026-2030

lluvias (dic-abr): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla
00    0.0    0.0    0.0  100.0
01    0.0    0.0    0.0  100.0
02    0.0    0.0    0.0  100.0
03    0.0    0.0    0.0  100.0
04    0.0    0.0    0.0  100.0
05    0.0    0.0    0.0  100.0
06   13.0    0.0    0.0   86.6
07   63.8    0.0    0.0   35.1
08   64.2    0.0    0.0   34.8
09   63.4    0.2    0.2   34.8
10   55.1    4.2    4.8   34.8
11   39.6   15.5   19.9   34.2
12   30.7   22.5   37.2   28.5
13   24.5   26.3   52.0   21.0
14   22.0   26.9   60.0   15.8
15   21.3   26.6   62.7   13.9
16   21.8   22.4   60.0   13.5
17   25.5   15.1   53.1   13.4
18   27.7    3.8   38.8   20.1
19    3.7    0.0    5.4   88.0
20    0.0    0.0    0.0  100.0
21    0.0    0.0    0.0  100.0
22    0.0    0.0    0.0  100.0
23    0.0    0.0    0.0  100.0

seca (may-nov): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla
00    0.0    0.0    0.0  100.0
01    0.0    0.0    0.0  100.0
02    0.0    0.0    0.0  100.0
03    0.0    0.0    0.0  100.0
04    0.0    0.0    0.0  100.0
05    0.0    0.0    0.0  100.0
06   10.5    0.0    0.0   88.6
07   50.2    0.0    0.0   38.2
08   58.3    0.0    0.0   22.8
09   57.6    0.9    0.9   22.7
10   52.0    6.8    7.8   22.2
11   41.9   17.6   21.3   20.7
12   32.8   29.9   40.3   16.9
13   27.9   37.4   54.8   12.4
14   25.0   41.3   63.8    8.2
15   23.4   42.2   67.4    6.1
16   25.2   37.8   64.2    5.5
17   31.0   24.5   52.5    5.5
18   24.7    7.7   25.4   40.1
19    0.0    0.0    0.0  100.0
20    0.0    0.0    0.0  100.0
21    0.0    0.0    0.0  100.0
22    0.0    0.0    0.0  100.0
23    0.0    0.0    0.0  100.0
lluvias: 1514 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 40 %; de esos, come en la mañana y en la tarde: 91 %
  en esos días, horas comiendo: mañana (06-11) 4.0, mediodía (11-16) 2.2, tarde (16-20) 1.7
seca: 1525 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 63 %; de esos, come en la mañana y en la tarde: 86 %
  en esos días, horas comiendo: mañana (06-11) 2.8, mediodía (11-16) 2.0, tarde (16-20) 1.1

energía de los gansos por mes (promedio/mínimo): 0.84/0.62 0.84/0.62 0.84/0.63 0.84/0.62 0.84/0.62 0.83/0.40 0.81/0.43 0.79/0.40 0.79/0.40 0.80/0.44 0.81/0.42 0.84/0.60
ganso-1: 2.0 idas por año, 28 días fuera por año
ganso-2: 6.8 idas por año, 89 días fuera por año
```

### empieza_a / baja_hasta = 34-33

```
config/demo.json con este margen, 2026-2030

lluvias (dic-abr): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla
00    0.0    0.0    0.0  100.0
01    0.0    0.0    0.0  100.0
02    0.0    0.0    0.0  100.0
03    0.0    0.0    0.0  100.0
04    0.0    0.0    0.0  100.0
05    0.0    0.0    0.0  100.0
06   14.5    0.0    0.0   85.4
07   70.3    0.0    0.0   29.5
08   70.5    0.0    0.0   29.4
09   69.4    0.6    0.6   29.4
10   56.2   10.0   10.8   29.4
11   38.8   24.1   30.0   28.0
12   27.3   33.3   48.9   21.3
13   20.7   37.6   62.4   14.4
14   17.6   39.0   69.1   10.7
15   16.6   39.0   71.3    9.4
16   17.6   35.9   69.2    9.0
17   21.6   28.5   62.8    9.0
18   29.4   12.3   44.4   16.0
19    4.7    0.6    5.9   86.9
20    0.0    0.0    0.0  100.0
21    0.0    0.0    0.0  100.0
22    0.0    0.0    0.0  100.0
23    0.0    0.0    0.0  100.0

seca (may-nov): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla
00    0.0    0.0    0.0  100.0
01    0.0    0.0    0.0  100.0
02    0.0    0.0    0.0  100.0
03    0.0    0.0    0.0  100.0
04    0.0    0.0    0.0  100.0
05    0.0    0.0    0.0  100.0
06   11.8    0.0    0.0   87.5
07   54.4    0.0    0.0   34.8
08   62.8    0.0    0.0   18.7
09   61.0    2.5    2.6   18.6
10   52.5   11.5   12.1   18.3
11   40.8   25.7   29.0   16.1
12   31.9   39.3   48.6   12.7
13   25.7   47.5   62.9    8.6
14   21.4   52.8   71.1    5.4
15   20.2   53.5   73.5    4.4
16   21.2   51.0   71.4    4.3
17   28.5   37.9   59.4    4.2
18   22.8   16.1   29.7   39.9
19    0.0    0.0    0.0  100.0
20    0.0    0.0    0.0  100.0
21    0.0    0.0    0.0  100.0
22    0.0    0.0    0.0  100.0
23    0.0    0.0    0.0  100.0
lluvias: 1478 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 51 %; de esos, come en la mañana y en la tarde: 82 %
  en esos días, horas comiendo: mañana (06-11) 3.9, mediodía (11-16) 1.7, tarde (16-20) 1.3
seca: 1438 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 74 %; de esos, come en la mañana y en la tarde: 73 %
  en esos días, horas comiendo: mañana (06-11) 2.8, mediodía (11-16) 1.7, tarde (16-20) 0.9

energía de los gansos por mes (promedio/mínimo): 0.84/0.60 0.84/0.62 0.83/0.59 0.82/0.54 0.83/0.58 0.82/0.42 0.81/0.41 0.78/0.40 0.77/0.36 0.79/0.37 0.78/0.41 0.83/0.48
ganso-1: 2.8 idas por año, 47 días fuera por año
ganso-2: 7.2 idas por año, 94 días fuera por año
```

### empieza_a / baja_hasta = 33-32

```
config/demo.json con este margen, 2026-2030

lluvias (dic-abr): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla
00    0.0    0.0    0.0  100.0
01    0.0    0.0    0.0  100.0
02    0.0    0.0    0.0  100.0
03    0.0    0.0    0.0  100.0
04    0.0    0.0    0.0  100.0
05    0.0    0.0    0.0  100.0
06   16.3    0.0    0.0   83.7
07   77.6    0.0    0.0   22.1
08   77.7    0.0    0.0   22.0
09   75.2    2.3    2.3   22.0
10   56.8   18.7   19.4   21.8
11   35.7   37.4   42.1   19.3
12   23.4   47.9   61.4   13.1
13   17.3   52.4   72.6    8.0
14   13.7   55.9   79.7    4.9
15   13.2   56.1   81.0    4.2
16   15.0   52.9   78.4    3.9
17   20.1   45.7   71.8    3.9
18   29.9   26.3   51.9   11.1
19    5.6    1.9    6.7   86.1
20    0.0    0.0    0.0  100.0
21    0.0    0.0    0.0  100.0
22    0.0    0.0    0.0  100.0
23    0.0    0.0    0.0  100.0

seca (may-nov): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla
00    0.0    0.0    0.0  100.0
01    0.0    0.0    0.0  100.0
02    0.0    0.0    0.0  100.0
03    0.0    0.0    0.0  100.0
04    0.0    0.0    0.0  100.0
05    0.0    0.0    0.0  100.0
06   13.3    0.0    0.0   86.1
07   59.9    0.0    0.0   29.4
08   67.9    0.1    0.1   14.3
09   63.6    4.7    4.8   14.2
10   53.4   16.4   17.3   13.3
11   39.4   34.4   37.9   11.5
12   29.4   49.2   57.2    8.7
13   22.9   58.2   70.1    5.2
14   17.7   63.9   78.6    2.9
15   16.2   65.4   81.8    1.4
16   16.7   63.7   80.4    1.3
17   24.8   51.9   69.2    1.3
18   22.6   23.5   33.9   38.6
19    0.0    0.0    0.0  100.0
20    0.0    0.0    0.0  100.0
21    0.0    0.0    0.0  100.0
22    0.0    0.0    0.0  100.0
23    0.0    0.0    0.0  100.0
lluvias: 1479 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 67 %; de esos, come en la mañana y en la tarde: 65 %
  en esos días, horas comiendo: mañana (06-11) 3.7, mediodía (11-16) 1.2, tarde (16-20) 1.0
seca: 1308 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 83 %; de esos, come en la mañana y en la tarde: 63 %
  en esos días, horas comiendo: mañana (06-11) 2.9, mediodía (11-16) 1.5, tarde (16-20) 0.8

energía de los gansos por mes (promedio/mínimo): 0.83/0.45 0.83/0.52 0.82/0.49 0.80/0.43 0.82/0.51 0.79/0.43 0.79/0.42 0.78/0.44 0.77/0.37 0.79/0.39 0.70/0.18 0.79/0.20
ganso-1: 5.0 idas por año, 74 días fuera por año
ganso-2: 7.2 idas por año, 91 días fuera por año
```

### empieza_a / baja_hasta = 36-32

```
config/demo.json con este margen, 2026-2030

lluvias (dic-abr): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla
00    0.0    0.0    0.0  100.0
01    0.0    0.0    0.0  100.0
02    0.0    0.0    0.0  100.0
03    0.0    0.0    0.0  100.0
04    0.0    0.0    0.0  100.0
05    0.0    0.0    0.0  100.0
06   13.9    0.0    0.0   86.1
07   68.8    0.0    0.0   31.1
08   68.9    0.0    0.0   31.0
09   68.6    0.0    0.0   31.0
10   63.0    3.3    3.3   31.0
11   44.7   18.0   18.8   30.9
12   29.2   32.8   36.4   29.6
13   22.8   41.8   48.6   24.7
14   18.2   47.4   57.5   20.8
15   17.1   47.9   60.5   18.6
16   15.8   43.9   58.5   18.0
17   19.4   34.9   50.8   18.0
18   20.9   21.6   37.8   24.7
19    3.1    1.8    4.4   88.6
20    0.0    0.0    0.0  100.0
21    0.0    0.0    0.0  100.0
22    0.0    0.0    0.0  100.0
23    0.0    0.0    0.0  100.0

seca (may-nov): hora, % de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla
00    0.0    0.0    0.0  100.0
01    0.0    0.0    0.0  100.0
02    0.0    0.0    0.0  100.0
03    0.0    0.0    0.0  100.0
04    0.0    0.0    0.0  100.0
05    0.0    0.0    0.0  100.0
06   12.3    0.0    0.0   87.2
07   56.4    0.0    0.0   34.0
08   65.4    0.0    0.0   18.1
09   65.1    0.3    0.3   18.0
10   56.9    7.9    7.9   17.9
11   43.6   21.7   22.2   17.6
12   31.7   37.2   40.0   16.5
13   23.9   48.8   56.1   14.3
14   19.4   55.6   65.2   11.3
15   17.8   56.4   68.5    9.4
16   19.0   52.2   66.2    9.0
17   26.4   39.2   54.5    8.9
18   17.9   21.2   30.8   42.5
19    0.0    0.0    0.0  100.0
20    0.0    0.0    0.0  100.0
21    0.0    0.0    0.0  100.0
22    0.0    0.0    0.0  100.0
23    0.0    0.0    0.0  100.0
lluvias: 1462 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 57 %; de esos, come en la mañana y en la tarde: 53 %
  en esos días, horas comiendo: mañana (06-11) 3.5, mediodía (11-16) 1.4, tarde (16-20) 0.9
seca: 1466 días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: 70 %; de esos, come en la mañana y en la tarde: 56 %
  en esos días, horas comiendo: mañana (06-11) 3.0, mediodía (11-16) 1.5, tarde (16-20) 0.7

energía de los gansos por mes (promedio/mínimo): 0.84/0.60 0.84/0.62 0.83/0.59 0.81/0.59 0.83/0.59 0.82/0.47 0.79/0.41 0.80/0.45 0.78/0.40 0.79/0.38 0.76/0.37 0.82/0.46
ganso-1: 3.2 idas por año, 47 días fuera por año
ganso-2: 6.2 idas por año, 93 días fuera por año
```

