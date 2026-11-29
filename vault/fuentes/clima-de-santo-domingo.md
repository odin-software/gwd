---
tipo: fuente
clase: datos
fecha: 2026-11-29
estado: primera pasada (promedios mensuales; falta cómo es un día)
trajo: Claude, para el primer demo
---

# El clima de Santo Domingo

Datos para el [[demo-01-tiempo-y-clima|Demo 1 — Tiempo y clima]]. Kendry escogió Santo Domingo porque lo conoce y puede juzgar con solo mirar si el resultado es creíble.

## Fuentes

1. **Normales climáticas 1991–2020 de la Organización Meteorológica Mundial**, estación Santo Domingo (número 78486, a 14 metros de altura), publicadas por NOAA. Son promedios de treinta años. Copia en `recursos/originales/clima-santo-domingo-normales-noaa-1991-2020.csv`. Original: https://www.ncei.noaa.gov/data/oceans/archive/arc0216/0253808/5.5/data/0-data/Region-4-WMO-Normals-9120/DominicanRepublic/CSV/SantoDomingo_78486.csv
2. **Wikipedia en inglés, artículo "Santo Domingo", sección de clima.** Fuente secundaria. De ahí salen los días con lluvia y la humedad, que el artículo atribuye a ONAMET para 1971–2000. No se consultó ONAMET directamente.
3. **Cálculo de Claude** para la duración del día, a partir de la latitud de la estación.

## Los números

| Mes | Lluvia (mm) | Días con lluvia | Máxima (°C) | Mínima (°C) | Humedad (%) |
|---|---|---|---|---|---|
| Enero | 68 | 8 | 30.0 | 21.2 | 82 |
| Febrero | 59 | 7 | 30.0 | 21.2 | 81 |
| Marzo | 54 | 7 | 30.5 | 21.7 | 80 |
| Abril | 86 | 7 | 30.9 | 22.5 | 79 |
| Mayo | 151 | 11 | 31.3 | 23.5 | 82 |
| Junio | 119 | 9 | 31.9 | 24.2 | 82 |
| Julio | 157 | 11 | 32.2 | 24.2 | 82 |
| Agosto | 195 | 12 | 32.3 | 24.3 | 83 |
| Septiembre | 192 | 12 | 32.4 | 24.1 | 84 |
| Octubre | 177 | 13 | 32.0 | 23.8 | 85 |
| Noviembre | 148 | 11 | 31.3 | 22.9 | 84 |
| Diciembre | 77 | 9 | 30.6 | 21.9 | 83 |
| **Año** | **1 482** | **115** | **31.3** | **23.0** | **82** |

Lluvia y temperaturas: fuente 1. Días con lluvia y humedad: fuente 2.

## Lo que dicen

- **Hay dos épocas, y se distinguen por la lluvia.** De diciembre a abril llueve menos: entre 54 y 86 milímetros al mes. De mayo a noviembre llueve entre 119 y 195. Junio baja un poco entre mayo y julio.
- **Llueve todo el año.** Hasta en el mes más seco hay unos siete días con lluvia.
- **La temperatura casi no cambia.** Entre el mes más fresco y el más caliente hay menos de tres grados. La diferencia entre el día y la noche, unos ocho o nueve grados, es más grande que la diferencia entre enero y agosto.
- **El día dura parecido todo el año.** Unas 10 horas y 53 minutos en diciembre y unas 13 horas y 7 minutos en junio (fuente 3; el cálculo no cuenta el resplandor del amanecer y el atardecer).
- **Siempre hay humedad**, entre 79 y 85 por ciento.

Para el demo esto importa: en Santo Domingo las estaciones no se notan por el frío ni por la duración del día. Se notan por la lluvia.

## Lo que estos datos no dicen

Son promedios de un mes. No dicen cómo es un día, y ahí está lo que hace que el clima se sienta creíble:

- A qué hora del día suele llover.
- Cuánto dura un aguacero y qué tan fuerte cae.
- Si los días de lluvia vienen juntos o salteados.
- Cómo es el cielo: cuánta nube hay en un día sin lluvia.
- El viento.
- Las tormentas y los huracanes.

Eso pide datos diarios u horarios, y lo que Kendry sabe de vivir ahí. Está en [[por-investigar|Por investigar]].
