# El cielo de la portada sale de la simulación

Encargo [[a-0006-el-cielo-de-la-portada-desde-los-dias|a-0006]], de [[d-0033-la-portada-es-un-mundo-con-clima-de-verdad|D-0033]] y [[a-0005-los-dias-de-la-portada|A-0005]]. La escena y el ángulo no cambian. Cambia de dónde sale el cielo de Santo Domingo: antes, del clima de prueba de `weather.js`; ahora, de los días que saca la simulación.

## Cómo pasa cada dato del contrato a lo que pinta la portada

| Contrato del Demo 1 | Portada | Por qué |
|---|---|---|
| `sol_altura`, `sol_rumbo` | el sol, su luz y la lectura "Sol" del hero | Lo recomendó `arquitecto`: así la portada y la simulación nunca dicen cosas distintas. `sun.js` queda solo si no hay días. |
| `nubes` | `cover`, tal cual | Las dos van de 0 a 1 y dicen cuánto cielo está cubierto. |
| `lluvia` (mm/h) | `rain` = 1 − e^(−lluvia/8) | Es la regla de los demos: 0.3 con 2.8 mm/h, casi 1 con 28. |
| `mojado` | `wet`, tal cual | |
| `viento_fuerza` (km/h) | `wind` = fuerza / 20, con rachas | 20 km/h vale lo que el viento fuerte de antes. Las rachas de un minuto a otro son aspecto: el clima da el viento cada 10 minutos. |
| `viento_rumbo` | hacia dónde van las nubes | Antes era una dirección fija. |
| — | `sunVis`, la nube que tapa el sol | Es aspecto, no clima. Sigue igual, pero sale de `nubes`, y con lluvia el sol casi no pasa (× 1 − 0.9·`rain`). |

- **Entre una fila y otra** (10 minutos), en línea recta. Los rumbos van por el lado corto del círculo.
- **Si falta el día**, se usa el más cercano que haya, hasta 7 días hacia cada lado, a la misma hora.
- **Si no hay ninguno** (pnpm dev sin días), el cielo queda despejado y en calma, con el sol de la cuenta: no se inventa clima.
- **Mientras llega el día** (un instante al cargar), ese mundo no se pinta.
- **La sección "Dos lugares"** usa el mismo Santo Domingo. Tucson sigue con `weather.js`, porque no tiene días publicados.

## Antes y después

Mismo encuadre, a las 9:00, 15:00, 18:30 y 22:00. A la izquierda, el clima de prueba; a la derecha, la simulación.

**2 de diciembre**, con un aguacero de 45.7 mm/h a las 15:00:

![[cielo-de-la-simulacion-2026-12-02.jpg]]

**11 de diciembre:**

![[cielo-de-la-simulacion-2026-12-11.jpg]]

## Lo que queda por decidir

**Un aguacero fuerte se ve como un día nublado claro.** La portada no tenía cómo pintar uno: su clima de prueba casi no llovía. Recomendación: que la lluvia apague la luz y oscurezca el cielo con la misma regla de los demos. Sería un cambio de aspecto, así que espera a Kendry.
