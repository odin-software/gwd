---
tipo: medida
encargo: m-0005
fecha: 2026-12-08
commit: b164f4a
---

# Lo simulado al lado de lo medido: 200 años

Salida tal cual de `go run ./cmd/medir -desde 2000 -hasta 2199 -paso 10`, en `demos/demo-01/sim/`, con el código del commit `b164f4a`. En cada casilla, primero lo simulado y después lo medido (o la tabla de la regla). La lectura está en [[demo-01-simulacion|La simulación del Demo 1]].

Corrida: 200 años (2000 a 2199), una muestra cada 10 minutos.

### Ánimos por mes (simulado / tabla de la regla 1)

| Mes | tranquilo | cargado | temporal | Lo más lejos |
|---|---|---|---|---|
| ene | 67.7 / 67 | 23.3 / 24 | 9.0 / 9 | 0.7 puntos |
| feb | 63.3 / 64 | 26.2 / 26 | 10.5 / 10 | 0.7 puntos |
| mar | 71.5 / 70 | 19.2 / 21 | 9.4 / 9 | 1.8 puntos |
| abr | 60.9 / 60 | 28.0 / 29 | 11.2 / 11 | 1.0 puntos |
| may | 58.2 / 56 | 25.6 / 28 | 16.2 / 16 | 2.4 puntos |
| jun | 65.8 / 61 | 24.8 / 28 | 9.4 / 11 | 4.7 puntos |
| jul | 48.2 / 49 | 45.5 / 45 | 6.3 / 7 | 0.8 puntos |
| ago | 43.6 / 44 | 47.1 / 46 | 9.3 / 10 | 1.1 puntos |
| sep | 40.3 / 40 | 50.3 / 49 | 9.4 / 10 | 1.3 puntos |
| oct | 35.9 / 37 | 50.2 / 50 | 13.9 / 13 | 1.1 puntos |
| nov | 44.4 / 46 | 43.4 / 42 | 12.3 / 12 | 1.7 puntos |
| dic | 54.5 / 58 | 37.3 / 34 | 8.2 / 8 | 3.5 puntos |

### Pegado: qué parte de los días repite el ánimo de ayer

| Época | tranquilo | cargado | temporal |
|---|---|---|---|
| seca | 72 % | 41 % | 28 % |
| lluvias | 62 % | 55 % | 37 % |

Medido (regla 1, cómo se comprueba): cargado sigue a cargado 40 % en la seca y 54 % en lluvias; tranquilo a tranquilo 72 % y 61 %.

- Racha media de temporal en seca: 1.39 días.
- Racha media de temporal en lluvias: 1.59 días.
- Medido: 1.3 días en la seca y 1.5 en lluvias.

### Lluvia aquí por ánimo (simulado / tabla de la regla 2)

| Ánimo | Época | Días con lluvia | Aguaceros por día con lluvia | Ligera / moderada / fuerte |
|---|---|---|---|---|
| tranquilo | seca | 13.3 % / 13 % | 1.00 / 1.00 | 82/17/1 / 81/17/1 |
| tranquilo | lluvias | 19.5 % / 19 % | 1.00 / 1.00 | 76/21/3 / 76/21/3 |
| cargado | seca | 61.3 % / 61 % | 1.25 / 1.25 | 63/28/9 / 64/27/9 |
| cargado | lluvias | 58.9 % / 59 % | 1.25 / 1.25 | 54/33/13 / 54/33/13 |
| temporal | seca | 75.5 % / 77 % | 1.38 / 1.40 | 59/27/13 / 60/28/13 |
| temporal | lluvias | 88.7 % / 89 % | 1.59 / 1.60 | 42/33/24 / 44/32/24 |

### Cuánto dura un aguacero (simulado / estación, m-0002 pregunta 2)

| Época | Hasta 1 h | Más de 3 h | Más de 6 h | Aguaceros al año |
|---|---|---|---|---|
| seca | 26 % / 58 % | 28 % / 8 % | 9.4 % / 2 % | 59 / ~66 |
| lluvias | 34 % / 51 % | 34 % / 16 % | 13.7 % / 5 % | 118 / ~139 |

### Lluvia por mes (simulado / normales)

| Mes | mm al mes | Días con 1 mm o más | Días con 0.1 mm o más | Días con lluvia (ONAMET) |
|---|---|---|---|---|
| ene | 60 / 68 | 7.1 | 9.9 | 8 |
| feb | 63 / 59 | 7.0 | 9.6 | 7 |
| mar | 53 / 54 | 6.4 | 9.1 | 7 |
| abr | 68 / 86 | 7.9 | 10.4 | 7 |
| may | 125 / 151 | 10.1 | 13.6 | 11 |
| jun | 87 / 119 | 8.0 | 11.3 | 9 |
| jul | 96 / 157 | 9.7 | 13.4 | 11 |
| ago | 110 / 195 | 10.4 | 14.1 | 12 |
| sep | 117 / 192 | 10.8 | 14.7 | 12 |
| oct | 138 / 177 | 12.1 | 16.0 | 13 |
| nov | 119 / 148 | 10.6 | 14.2 | 11 |
| dic | 77 / 77 | 8.9 | 11.7 | 9 |
| año | 1114 / 1483 | 109 | 148 | 117 |

### A qué hora llueve: parte de las horas en que está lloviendo (simulado / estación), en %

| Hora | seca | lluvias |
|---|---|---|
| 0 | 2.7 / 1.5 | 4.8 / 4.0 |
| 1 | 2.1 / 1.3 | 4.6 / 4.2 |
| 2 | 2.1 / 2.3 | 4.6 / 4.9 |
| 3 | 2.2 / 1.9 | 4.4 / 4.0 |
| 4 | 2.0 / 2.0 | 4.0 / 4.0 |
| 5 | 2.0 / 2.3 | 3.9 / 4.6 |
| 6 | 2.1 / 2.2 | 4.0 / 4.8 |
| 7 | 2.3 / 2.6 | 4.2 / 4.8 |
| 8 | 2.5 / 3.0 | 4.2 / 5.3 |
| 9 | 2.6 / 2.3 | 4.2 / 5.1 |
| 10 | 2.5 / 2.1 | 4.1 / 4.7 |
| 11 | 2.7 / 2.6 | 4.9 / 6.2 |
| 12 | 3.9 / 4.1 | 6.3 / 8.0 |
| 13 | 5.4 / 5.5 | 7.8 / 8.9 |
| 14 | 6.5 / 5.8 | 8.8 / 10.1 |
| 15 | 7.3 / 6.4 | 9.3 / 10.2 |
| 16 | 7.5 / 5.6 | 9.6 / 9.9 |
| 17 | 7.4 / 6.3 | 9.9 / 10.5 |
| 18 | 7.3 / 5.5 | 9.9 / 9.7 |
| 19 | 6.6 / 5.1 | 9.4 / 9.7 |
| 20 | 5.7 / 4.1 | 8.6 / 8.4 |
| 21 | 4.6 / 3.3 | 7.7 / 6.1 |
| 22 | 3.9 / 2.3 | 6.7 / 4.7 |
| 23 | 3.3 / 2.1 | 5.7 / 4.3 |

### Temperatura (simulado / normales)

| Mes | Máxima media | Mínima media |
|---|---|---|
| ene | 29.7 / 30.0 | 21.0 / 21.2 |
| feb | 29.6 / 30.0 | 21.0 / 21.2 |
| mar | 30.1 / 30.5 | 21.5 / 21.7 |
| abr | 30.5 / 30.9 | 22.2 / 22.5 |
| may | 30.6 / 31.3 | 22.7 / 23.5 |
| jun | 31.3 / 31.9 | 23.4 / 24.2 |
| jul | 31.6 / 32.2 | 23.5 / 24.2 |
| ago | 31.7 / 32.3 | 23.6 / 24.3 |
| sep | 31.7 / 32.4 | 23.3 / 24.1 |
| oct | 31.2 / 32.0 | 22.9 / 23.8 |
| nov | 30.6 / 31.3 | 22.2 / 22.9 |
| dic | 30.2 / 30.6 | 21.6 / 21.9 |

- Máxima media de los días tranquilo en seca: 30.3 °C.
- Máxima media de los días tranquilo en lluvias: 31.7 °C.
- Máxima media de los días cargado en seca: 29.9 °C.
- Máxima media de los días cargado en lluvias: 31.4 °C.
- Máxima media de los días temporal en seca: 28.2 °C.
- Máxima media de los días temporal en lluvias: 28.6 °C.
- Medido (regla 4, cómo se comprueba): días de temporal 28.6 °C en la seca y 29.5 °C en lluvias.

### Nubes en días sin aguacero cerca (simulado / curva medida de m-0004)

| Ánimo | Época | 3:00 | 9:00 | 12:00 | 16:00 | 19:00 | 22:00 |
|---|---|---|---|---|---|---|---|
| tranquilo | seca | 0.32 / 0.32 | 0.32 / 0.30 | 0.44 / 0.44 | 0.36 / 0.37 | 0.34 / 0.34 | 0.31 / 0.30 |
| tranquilo | lluvias | 0.30 / 0.30 | 0.35 / 0.31 | 0.42 / 0.43 | 0.34 / 0.34 | 0.33 / 0.33 | 0.30 / 0.30 |
| cargado | seca | 0.33 / 0.32 | 0.33 / 0.31 | 0.53 / 0.52 | 0.49 / 0.49 | 0.48 / 0.50 | 0.38 / 0.38 |
| cargado | lluvias | 0.30 / 0.29 | 0.34 / 0.28 | 0.46 / 0.47 | 0.44 / 0.43 | 0.44 / 0.45 | 0.35 / 0.35 |
| temporal | seca | 0.48 / 0.46 | 0.69 / 0.70 | 0.70 / 0.70 | 0.55 / 0.57 | 0.52 / 0.55 | 0.44 / 0.46 |
| temporal | lluvias | 0.48 / 0.43 | 0.66 / 0.60 | 0.65 / 0.65 | 0.59 / 0.53 | 0.55 / 0.55 | 0.48 / 0.45 |

### Viento (simulado / estación por 0.8)

| Época | 3:00 | 9:00 | 12:00 | 15:00 | 18:00 | 21:00 | Calma de noche (0 a 7 h) | Tarde (13 a 16 h) sobre 17 km/h |
|---|---|---|---|---|---|---|---|---|
| seca | 6.1 / 6.6 | 8.7 / 8.4 | 12.1 / 11.9 | 12.7 / 12.8 | 9.6 / 10.5 | 7.2 / 7.8 | 8 % / 10 % | 10 % / 10 % |
| lluvias | 5.6 / 6.2 | 8.6 / 8.4 | 11.0 / 10.9 | 11.2 / 11.5 | 8.3 / 9.1 | 6.5 / 7.2 | 11 % / 13 % | 4 % / 10 % |

### La lluvia de cerca (simulado / regla 2, puntos 5 y 6, de m-0007)

| Ánimo | Época | Se ven venir | Se ven al irse | No llegan, por día | Tiempo con algo en lluvia_cerca |
|---|---|---|---|---|---|
| tranquilo | seca | 7 % / 7 % | 14 % / 14 % | 0.18 / 0.18 | 1 % |
| tranquilo | lluvias | 7 % / 7 % | 14 % / 14 % | 0.14 / 0.14 | 1 % |
| cargado | seca | 47 % / 45 a 49 % | 33 % / 33 % | 1.89 / 1.90 | 13 % |
| cargado | lluvias | 47 % / 45 a 49 % | 34 % / 33 % | 1.50 / 1.50 | 12 % |
| temporal | seca | 30 % / 27 a 32 % | 30 % / 30 % | 0.90 / 0.90 | 9 % |
| temporal | lluvias | 29 % / 27 a 32 % | 30 % / 30 % | 0.70 / 0.70 | 9 % |

## Anexo del 2026-12-08: después de m-0009

Lo de arriba es la corrida del commit `b164f4a` y se queda como estaba. Esta es la misma medida (`go run ./cmd/medir -desde 2000 -hasta 2199 -paso 10`) con los números de [[m-0009-cuatro-ajustes-a-la-simulacion|m-0009]], en el commit `bb8c52e`: aguaceros más cortos y más seguidos, picos más altos y el temporal menos frío. La lectura está en [[cuatro-ajustes|Los cuatro ajustes]].

Corrida: 200 años (2000 a 2199), una muestra cada 10 minutos.

#### Ánimos por mes (simulado / tabla de la regla 1)

| Mes | tranquilo | cargado | temporal | Lo más lejos |
|---|---|---|---|---|
| ene | 67.7 / 67 | 23.3 / 24 | 9.0 / 9 | 0.7 puntos |
| feb | 63.3 / 64 | 26.2 / 26 | 10.5 / 10 | 0.7 puntos |
| mar | 71.5 / 70 | 19.2 / 21 | 9.4 / 9 | 1.8 puntos |
| abr | 60.9 / 60 | 28.0 / 29 | 11.2 / 11 | 1.0 puntos |
| may | 58.2 / 56 | 25.6 / 28 | 16.2 / 16 | 2.4 puntos |
| jun | 65.8 / 61 | 24.8 / 28 | 9.4 / 11 | 4.7 puntos |
| jul | 48.2 / 49 | 45.5 / 45 | 6.3 / 7 | 0.8 puntos |
| ago | 43.6 / 44 | 47.1 / 46 | 9.3 / 10 | 1.1 puntos |
| sep | 40.3 / 40 | 50.3 / 49 | 9.4 / 10 | 1.3 puntos |
| oct | 35.9 / 37 | 50.2 / 50 | 13.9 / 13 | 1.1 puntos |
| nov | 44.4 / 46 | 43.4 / 42 | 12.3 / 12 | 1.7 puntos |
| dic | 54.5 / 58 | 37.3 / 34 | 8.2 / 8 | 3.5 puntos |

#### Pegado: qué parte de los días repite el ánimo de ayer

| Época | tranquilo | cargado | temporal |
|---|---|---|---|
| seca | 72 % | 41 % | 28 % |
| lluvias | 62 % | 55 % | 37 % |

Medido (regla 1, cómo se comprueba): cargado sigue a cargado 40 % en la seca y 54 % en lluvias; tranquilo a tranquilo 72 % y 61 %.

- Racha media de temporal en seca: 1.39 días.
- Racha media de temporal en lluvias: 1.59 días.
- Medido: 1.3 días en la seca y 1.5 en lluvias.

#### Lluvia aquí por ánimo (simulado / tabla de la regla 2)

| Ánimo | Época | Días con lluvia | Aguaceros por día con lluvia | Ligera / moderada / fuerte |
|---|---|---|---|---|
| tranquilo | seca | 13.3 % / 13 % | 1.10 / 1.10 | 82/17/1 / 81/17/1 |
| tranquilo | lluvias | 19.5 % / 19 % | 1.17 / 1.16 | 76/21/3 / 76/21/3 |
| cargado | seca | 61.3 % / 61 % | 1.39 / 1.39 | 63/28/9 / 64/27/9 |
| cargado | lluvias | 58.9 % / 59 % | 1.44 / 1.44 | 54/33/13 / 54/33/13 |
| temporal | seca | 75.5 % / 77 % | 1.78 / 1.79 | 60/28/13 / 60/28/13 |
| temporal | lluvias | 88.7 % / 89 % | 2.00 / 2.00 | 43/33/24 / 44/32/24 |

#### Cuánto dura un aguacero (simulado / estación, m-0002 pregunta 2)

| Época | Hasta 1 h | Más de 3 h | Más de 6 h | Aguaceros al año |
|---|---|---|---|---|
| seca | 58 % / 58 % | 8 % / 8 % | 1.9 % / 2 % | 68 / ~66 |
| lluvias | 53 % / 51 % | 14 % / 16 % | 4.8 % / 5 % | 140 / ~139 |

#### Lluvia por mes (simulado / normales)

| Mes | mm al mes | Días con 1 mm o más | Días con 0.1 mm o más | Días con lluvia (ONAMET) |
|---|---|---|---|---|
| ene | 65 / 68 | 7.2 | 9.8 | 8 |
| feb | 66 / 59 | 7.1 | 9.5 | 7 |
| mar | 58 / 54 | 6.7 | 9.0 | 7 |
| abr | 75 / 86 | 8.0 | 10.4 | 7 |
| may | 159 / 151 | 10.5 | 13.4 | 11 |
| jun | 109 / 119 | 8.4 | 11.0 | 9 |
| jul | 122 / 157 | 10.3 | 13.2 | 11 |
| ago | 142 / 195 | 10.9 | 13.9 | 12 |
| sep | 143 / 192 | 11.3 | 14.4 | 12 |
| oct | 175 / 177 | 12.6 | 15.8 | 13 |
| nov | 151 / 148 | 10.8 | 13.9 | 11 |
| dic | 82 / 77 | 8.7 | 11.5 | 9 |
| año | 1347 / 1483 | 112 | 146 | 117 |

#### A qué hora llueve: parte de las horas en que está lloviendo (simulado / estación), en %

| Hora | seca | lluvias |
|---|---|---|
| 0 | 1.6 / 1.5 | 3.4 / 4.0 |
| 1 | 1.2 / 1.3 | 3.4 / 4.2 |
| 2 | 1.4 / 2.3 | 3.6 / 4.9 |
| 3 | 1.6 / 1.9 | 3.5 / 4.0 |
| 4 | 1.4 / 2.0 | 3.1 / 4.0 |
| 5 | 1.6 / 2.3 | 3.1 / 4.6 |
| 6 | 1.6 / 2.2 | 3.3 / 4.8 |
| 7 | 1.8 / 2.6 | 3.6 / 4.8 |
| 8 | 1.9 / 3.0 | 3.6 / 5.3 |
| 9 | 1.9 / 2.3 | 3.6 / 5.1 |
| 10 | 1.7 / 2.1 | 3.5 / 4.7 |
| 11 | 1.9 / 2.6 | 4.2 / 6.2 |
| 12 | 3.1 / 4.1 | 5.7 / 8.0 |
| 13 | 4.4 / 5.5 | 7.0 / 8.9 |
| 14 | 5.0 / 5.8 | 7.6 / 10.1 |
| 15 | 5.4 / 6.4 | 7.8 / 10.2 |
| 16 | 5.2 / 5.6 | 7.7 / 9.9 |
| 17 | 5.0 / 6.3 | 7.6 / 10.5 |
| 18 | 4.6 / 5.5 | 7.6 / 9.7 |
| 19 | 3.9 / 5.1 | 7.0 / 9.7 |
| 20 | 3.3 / 4.1 | 6.3 / 8.4 |
| 21 | 2.7 / 3.3 | 5.3 / 6.1 |
| 22 | 2.3 / 2.3 | 4.5 / 4.7 |
| 23 | 1.9 / 2.1 | 3.8 / 4.3 |

#### Temperatura (simulado / normales)

| Mes | Máxima media | Mínima media |
|---|---|---|
| ene | 29.7 / 30.0 | 21.0 / 21.2 |
| feb | 29.7 / 30.0 | 21.0 / 21.2 |
| mar | 30.1 / 30.5 | 21.5 / 21.7 |
| abr | 30.5 / 30.9 | 22.2 / 22.5 |
| may | 30.7 / 31.3 | 22.6 / 23.5 |
| jun | 31.4 / 31.9 | 23.4 / 24.2 |
| jul | 31.6 / 32.2 | 23.5 / 24.2 |
| ago | 31.7 / 32.3 | 23.5 / 24.3 |
| sep | 31.7 / 32.4 | 23.3 / 24.1 |
| oct | 31.3 / 32.0 | 22.9 / 23.8 |
| nov | 30.7 / 31.3 | 22.1 / 22.9 |
| dic | 30.2 / 30.6 | 21.6 / 21.9 |

- Máxima media de los días tranquilo en seca: 30.3 °C.
- Máxima media de los días tranquilo en lluvias: 31.7 °C.
- Máxima media de los días cargado en seca: 29.9 °C.
- Máxima media de los días cargado en lluvias: 31.3 °C.
- Máxima media de los días temporal en seca: 28.5 °C.
- Máxima media de los días temporal en lluvias: 29.5 °C.
- Medido (regla 4, cómo se comprueba): días de temporal 28.6 °C en la seca y 29.5 °C en lluvias.

#### Nubes en días sin aguacero cerca (simulado / curva medida de m-0004)

| Ánimo | Época | 3:00 | 9:00 | 12:00 | 16:00 | 19:00 | 22:00 |
|---|---|---|---|---|---|---|---|
| tranquilo | seca | 0.32 / 0.32 | 0.32 / 0.30 | 0.44 / 0.44 | 0.36 / 0.37 | 0.34 / 0.34 | 0.31 / 0.30 |
| tranquilo | lluvias | 0.30 / 0.30 | 0.35 / 0.31 | 0.42 / 0.43 | 0.34 / 0.34 | 0.33 / 0.33 | 0.30 / 0.30 |
| cargado | seca | 0.33 / 0.32 | 0.33 / 0.31 | 0.53 / 0.52 | 0.49 / 0.49 | 0.48 / 0.50 | 0.38 / 0.38 |
| cargado | lluvias | 0.30 / 0.29 | 0.34 / 0.28 | 0.46 / 0.47 | 0.44 / 0.43 | 0.44 / 0.45 | 0.35 / 0.35 |
| temporal | seca | 0.48 / 0.46 | 0.69 / 0.70 | 0.70 / 0.70 | 0.55 / 0.57 | 0.52 / 0.55 | 0.44 / 0.46 |
| temporal | lluvias | 0.48 / 0.43 | 0.66 / 0.60 | 0.65 / 0.65 | 0.59 / 0.53 | 0.55 / 0.55 | 0.48 / 0.45 |

#### Viento (simulado / estación por 0.8)

| Época | 3:00 | 9:00 | 12:00 | 15:00 | 18:00 | 21:00 | Calma de noche (0 a 7 h) | Tarde (13 a 16 h) sobre 17 km/h |
|---|---|---|---|---|---|---|---|---|
| seca | 6.2 / 6.6 | 8.8 / 8.4 | 12.1 / 11.9 | 12.7 / 12.8 | 9.6 / 10.5 | 7.2 / 7.8 | 8 % / 10 % | 10 % / 10 % |
| lluvias | 5.7 / 6.2 | 8.6 / 8.4 | 11.0 / 10.9 | 11.2 / 11.5 | 8.3 / 9.1 | 6.5 / 7.2 | 11 % / 13 % | 4 % / 10 % |

#### La lluvia de cerca (simulado / regla 2, puntos 5 y 6, de m-0007)

| Ánimo | Época | Se ven venir | Se ven al irse | No llegan, por día | Tiempo con algo en lluvia_cerca |
|---|---|---|---|---|---|
| tranquilo | seca | 7 % / 7 % | 15 % / 14 % | 0.18 / 0.18 | 1 % |
| tranquilo | lluvias | 7 % / 7 % | 14 % / 14 % | 0.14 / 0.14 | 1 % |
| cargado | seca | 47 % / 45 a 49 % | 33 % / 33 % | 1.89 / 1.90 | 14 % |
| cargado | lluvias | 48 % / 45 a 49 % | 34 % / 33 % | 1.50 / 1.50 | 12 % |
| temporal | seca | 30 % / 27 a 32 % | 30 % / 30 % | 0.90 / 0.90 | 10 % |
| temporal | lluvias | 30 % / 27 a 32 % | 30 % / 30 % | 0.70 / 0.70 | 10 % |

## Anexo del 2026-12-08: después de m-0011

Lo de arriba se queda como estaba. Esta es la misma medida (`go run ./cmd/medir -desde 2000 -hasta 2199 -paso 10`) con el agua de cada aguacero por mes de [[m-0011-el-agua-de-cada-aguacero-por-mes|m-0011]] (1.2 en julio a septiembre), en el commit `0d50078`. Trae una tabla nueva, "Hasta dónde llegan, por mes". La lectura está en [[agua-por-mes|El agua de cada aguacero, por mes]].

Corrida: 200 años (2000 a 2199), una muestra cada 10 minutos.

#### Ánimos por mes (simulado / tabla de la regla 1)

| Mes | tranquilo | cargado | temporal | Lo más lejos |
|---|---|---|---|---|
| ene | 67.7 / 67 | 23.3 / 24 | 9.0 / 9 | 0.7 puntos |
| feb | 63.3 / 64 | 26.2 / 26 | 10.5 / 10 | 0.7 puntos |
| mar | 71.5 / 70 | 19.2 / 21 | 9.4 / 9 | 1.8 puntos |
| abr | 60.9 / 60 | 28.0 / 29 | 11.2 / 11 | 1.0 puntos |
| may | 58.2 / 56 | 25.6 / 28 | 16.2 / 16 | 2.4 puntos |
| jun | 65.8 / 61 | 24.8 / 28 | 9.4 / 11 | 4.7 puntos |
| jul | 48.2 / 49 | 45.5 / 45 | 6.3 / 7 | 0.8 puntos |
| ago | 43.6 / 44 | 47.1 / 46 | 9.3 / 10 | 1.1 puntos |
| sep | 40.3 / 40 | 50.3 / 49 | 9.4 / 10 | 1.3 puntos |
| oct | 35.9 / 37 | 50.2 / 50 | 13.9 / 13 | 1.1 puntos |
| nov | 44.4 / 46 | 43.4 / 42 | 12.3 / 12 | 1.7 puntos |
| dic | 54.5 / 58 | 37.3 / 34 | 8.2 / 8 | 3.5 puntos |

#### Pegado: qué parte de los días repite el ánimo de ayer

| Época | tranquilo | cargado | temporal |
|---|---|---|---|
| seca | 72 % | 41 % | 28 % |
| lluvias | 62 % | 55 % | 37 % |

Medido (regla 1, cómo se comprueba): cargado sigue a cargado 40 % en la seca y 54 % en lluvias; tranquilo a tranquilo 72 % y 61 %.

- Racha media de temporal en seca: 1.39 días.
- Racha media de temporal en lluvias: 1.59 días.
- Medido: 1.3 días en la seca y 1.5 en lluvias.

#### Lluvia aquí por ánimo (simulado / tabla de la regla 2)

| Ánimo | Época | Días con lluvia | Aguaceros por día con lluvia | Ligera / moderada / fuerte |
|---|---|---|---|---|
| tranquilo | seca | 13.3 % / 13 % | 1.10 / 1.10 | 82/17/1 / 81/17/1 |
| tranquilo | lluvias | 19.5 % / 19 % | 1.17 / 1.16 | 76/21/3 / 76/21/3 |
| cargado | seca | 61.3 % / 61 % | 1.39 / 1.39 | 63/28/9 / 64/27/9 |
| cargado | lluvias | 58.9 % / 59 % | 1.44 / 1.44 | 54/33/13 / 54/33/13 |
| temporal | seca | 75.5 % / 77 % | 1.78 / 1.79 | 60/28/13 / 60/28/13 |
| temporal | lluvias | 88.7 % / 89 % | 2.00 / 2.00 | 43/33/24 / 44/32/24 |

#### Cuánto dura un aguacero (simulado / estación, m-0002 pregunta 2)

| Época | Hasta 1 h | Más de 3 h | Más de 6 h | Aguaceros al año |
|---|---|---|---|---|
| seca | 58 % / 58 % | 8 % / 8 % | 1.9 % / 2 % | 68 / ~66 |
| lluvias | 53 % / 51 % | 14 % / 16 % | 4.8 % / 5 % | 140 / ~139 |

#### Lluvia por mes (simulado / normales)

| Mes | mm al mes | Días con 1 mm o más | Días con 0.1 mm o más | Días con lluvia (ONAMET) |
|---|---|---|---|---|
| ene | 65 / 68 | 7.2 | 9.8 | 8 |
| feb | 66 / 59 | 7.1 | 9.5 | 7 |
| mar | 58 / 54 | 6.7 | 9.0 | 7 |
| abr | 75 / 86 | 8.0 | 10.4 | 7 |
| may | 159 / 151 | 10.5 | 13.4 | 11 |
| jun | 111 / 119 | 8.4 | 11.0 | 9 |
| jul | 142 / 157 | 10.9 | 13.2 | 11 |
| ago | 168 / 195 | 11.7 | 13.9 | 12 |
| sep | 166 / 192 | 11.9 | 14.4 | 12 |
| oct | 179 / 177 | 12.8 | 15.8 | 13 |
| nov | 151 / 148 | 10.8 | 13.9 | 11 |
| dic | 82 / 77 | 8.7 | 11.5 | 9 |
| año | 1423 / 1483 | 115 | 146 | 117 |

#### Hasta dónde llegan, por mes (regla 2, punto 7)

Con el agua del mes. Llegan a fuerte (m-0010, `+RA` de la estación): ene 6, feb 7, mar 6, abr 11, may 9, jun 9, jul 16, ago 12, sep 17, oct 13, nov 12, dic 5 %.

| Mes | Agua (mitad de mes) | Aguaceros al mes | Llegan a 7.6 mm/h | Llegan a 10 mm/h |
|---|---|---|---|---|
| ene | 1.00 | 13.1 | 20.4 % | 8.3 % |
| feb | 1.00 | 12.9 | 21.4 % | 8.1 % |
| mar | 1.00 | 12.3 | 18.6 % | 7.5 % |
| abr | 1.00 | 14.3 | 21.9 % | 9.1 % |
| may | 1.00 | 19.8 | 30.1 % | 15.6 % |
| jun | 1.00 | 15.8 | 28.7 % | 15.2 % |
| jul | 1.20 | 19.0 | 35.7 % | 22.9 % |
| ago | 1.20 | 20.3 | 37.6 % | 25.6 % |
| sep | 1.20 | 20.9 | 35.8 % | 23.1 % |
| oct | 1.00 | 23.4 | 31.5 % | 17.2 % |
| nov | 1.00 | 20.4 | 30.7 % | 15.4 % |
| dic | 1.00 | 15.8 | 21.3 % | 9.3 % |

Lo más fuerte que llovió en una muestra: 50.00 mm/h.

#### A qué hora llueve: parte de las horas en que está lloviendo (simulado / estación), en %

| Hora | seca | lluvias |
|---|---|---|
| 0 | 1.6 / 1.5 | 3.4 / 4.0 |
| 1 | 1.2 / 1.3 | 3.4 / 4.2 |
| 2 | 1.4 / 2.3 | 3.6 / 4.9 |
| 3 | 1.6 / 1.9 | 3.5 / 4.0 |
| 4 | 1.4 / 2.0 | 3.1 / 4.0 |
| 5 | 1.6 / 2.3 | 3.1 / 4.6 |
| 6 | 1.6 / 2.2 | 3.3 / 4.8 |
| 7 | 1.8 / 2.6 | 3.6 / 4.8 |
| 8 | 1.9 / 3.0 | 3.6 / 5.3 |
| 9 | 1.9 / 2.3 | 3.6 / 5.1 |
| 10 | 1.7 / 2.1 | 3.5 / 4.7 |
| 11 | 1.9 / 2.6 | 4.2 / 6.2 |
| 12 | 3.1 / 4.1 | 5.7 / 8.0 |
| 13 | 4.4 / 5.5 | 7.0 / 8.9 |
| 14 | 5.0 / 5.8 | 7.6 / 10.1 |
| 15 | 5.4 / 6.4 | 7.8 / 10.2 |
| 16 | 5.2 / 5.6 | 7.7 / 9.9 |
| 17 | 5.0 / 6.3 | 7.6 / 10.5 |
| 18 | 4.6 / 5.5 | 7.6 / 9.7 |
| 19 | 3.9 / 5.1 | 7.0 / 9.7 |
| 20 | 3.3 / 4.1 | 6.3 / 8.4 |
| 21 | 2.7 / 3.3 | 5.3 / 6.1 |
| 22 | 2.3 / 2.3 | 4.5 / 4.7 |
| 23 | 1.9 / 2.1 | 3.8 / 4.3 |

#### Temperatura (simulado / normales)

| Mes | Máxima media | Mínima media |
|---|---|---|
| ene | 29.7 / 30.0 | 21.0 / 21.2 |
| feb | 29.7 / 30.0 | 21.0 / 21.2 |
| mar | 30.1 / 30.5 | 21.5 / 21.7 |
| abr | 30.5 / 30.9 | 22.2 / 22.5 |
| may | 30.7 / 31.3 | 22.6 / 23.5 |
| jun | 31.4 / 31.9 | 23.4 / 24.2 |
| jul | 31.6 / 32.2 | 23.5 / 24.2 |
| ago | 31.7 / 32.3 | 23.5 / 24.3 |
| sep | 31.7 / 32.4 | 23.3 / 24.1 |
| oct | 31.3 / 32.0 | 22.9 / 23.8 |
| nov | 30.7 / 31.3 | 22.1 / 22.9 |
| dic | 30.2 / 30.6 | 21.6 / 21.9 |

- Máxima media de los días tranquilo en seca: 30.3 °C.
- Máxima media de los días tranquilo en lluvias: 31.7 °C.
- Máxima media de los días cargado en seca: 29.9 °C.
- Máxima media de los días cargado en lluvias: 31.3 °C.
- Máxima media de los días temporal en seca: 28.5 °C.
- Máxima media de los días temporal en lluvias: 29.5 °C.
- Medido (regla 4, cómo se comprueba): días de temporal 28.6 °C en la seca y 29.5 °C en lluvias.

#### Nubes en días sin aguacero cerca (simulado / curva medida de m-0004)

| Ánimo | Época | 3:00 | 9:00 | 12:00 | 16:00 | 19:00 | 22:00 |
|---|---|---|---|---|---|---|---|
| tranquilo | seca | 0.32 / 0.32 | 0.32 / 0.30 | 0.44 / 0.44 | 0.36 / 0.37 | 0.34 / 0.34 | 0.31 / 0.30 |
| tranquilo | lluvias | 0.30 / 0.30 | 0.35 / 0.31 | 0.42 / 0.43 | 0.34 / 0.34 | 0.33 / 0.33 | 0.30 / 0.30 |
| cargado | seca | 0.33 / 0.32 | 0.33 / 0.31 | 0.53 / 0.52 | 0.49 / 0.49 | 0.48 / 0.50 | 0.38 / 0.38 |
| cargado | lluvias | 0.30 / 0.29 | 0.34 / 0.28 | 0.46 / 0.47 | 0.44 / 0.43 | 0.44 / 0.45 | 0.35 / 0.35 |
| temporal | seca | 0.48 / 0.46 | 0.69 / 0.70 | 0.70 / 0.70 | 0.55 / 0.57 | 0.52 / 0.55 | 0.44 / 0.46 |
| temporal | lluvias | 0.48 / 0.43 | 0.66 / 0.60 | 0.65 / 0.65 | 0.59 / 0.53 | 0.55 / 0.55 | 0.48 / 0.45 |

#### Viento (simulado / estación por 0.8)

| Época | 3:00 | 9:00 | 12:00 | 15:00 | 18:00 | 21:00 | Calma de noche (0 a 7 h) | Tarde (13 a 16 h) sobre 17 km/h |
|---|---|---|---|---|---|---|---|---|
| seca | 6.2 / 6.6 | 8.8 / 8.4 | 12.1 / 11.9 | 12.7 / 12.8 | 9.6 / 10.5 | 7.2 / 7.8 | 8 % / 10 % | 10 % / 10 % |
| lluvias | 5.7 / 6.2 | 8.6 / 8.4 | 11.0 / 10.9 | 11.2 / 11.5 | 8.3 / 9.1 | 6.5 / 7.2 | 11 % / 13 % | 4 % / 10 % |

#### La lluvia de cerca (simulado / regla 2, puntos 5 y 6, de m-0007)

| Ánimo | Época | Se ven venir | Se ven al irse | No llegan, por día | Tiempo con algo en lluvia_cerca |
|---|---|---|---|---|---|
| tranquilo | seca | 7 % / 7 % | 15 % / 14 % | 0.18 / 0.18 | 1 % |
| tranquilo | lluvias | 7 % / 7 % | 14 % / 14 % | 0.14 / 0.14 | 1 % |
| cargado | seca | 47 % / 45 a 49 % | 33 % / 33 % | 1.89 / 1.90 | 14 % |
| cargado | lluvias | 48 % / 45 a 49 % | 34 % / 33 % | 1.50 / 1.50 | 12 % |
| temporal | seca | 30 % / 27 a 32 % | 30 % / 30 % | 0.90 / 0.90 | 10 % |
| temporal | lluvias | 30 % / 27 a 32 % | 30 % / 30 % | 0.70 / 0.70 | 10 % |
