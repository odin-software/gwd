---
tipo: informe
encargo: m-0009
fecha: 2026-12-08
sesion: chief-of-staff
commit: bb8c52e
---

# Los cuatro ajustes a la simulación del Demo 1

Respuesta de construcción al encargo [[m-0009-cuatro-ajustes-a-la-simulacion|m-0009]]. Lo hizo un subagente de `chief-of-staff` en su worktree; falta la revisión de otro agente antes de entrar a `main`. Todo lo que dice esta nota es cierto en el commit `bb8c52e` (2026-12-08). Los números simulados salen de `go run ./cmd/medir -desde 2000 -hasta 2199 -paso 10` (200 años); la salida completa está en el anexo de [[medir-200-anios|Lo simulado al lado de lo medido: 200 años]].

Solo cambiaron números de `config/santo-domingo.json`, regenerado con `config/armar_santo_domingo.py` ([[d-0022-la-forma-es-del-sistema-los-numeros-del-mundo|D-0022]]). El código del clima no se tocó. Lo que cae aquí sigue sin depender de los aguaceros de cerca (la prueba pasa).

## En corto

| | Antes | Ahora | Medido |
|---|---|---|---|
| Duran hasta 1 hora, seca / lluvias | 26 % / 34 % | 58 % / 53 % | 58 % / 51 % |
| Duran más de 3 horas, seca / lluvias | 28 % / 34 % | 8 % / 14 % | 8 % / 16 % |
| Aguaceros al año, seca / lluvias | 59 / 118 | 68 / 140 | ~66 / ~139 |
| Lluvia del año | 1 114 mm | 1 347 mm | 1 483 mm (normales) |
| Julio, agosto, septiembre | 96, 110, 117 mm | 122, 142, 143 mm | 157, 195, 192 mm |
| Máxima de los días de temporal, seca / lluvias | 28.2 / 28.6 °C | 28.5 / 29.5 °C | 28.6 / 29.5 °C |
| Hora más lluviosa, seca / lluvias | 16:00–18:00 | 15:00 / 15:00 | 15:00 / 17:00 (casi pareja de 14 a 19) |
| Días con 1 mm o más al año | 109 | 112 | 117 (ONAMET) |

**Lo que no cuadró: julio a septiembre siguen con tres cuartos de su lluvia, y con picos no se arregla.** Abajo, por qué y qué recomiendo.

## 1. Los aguaceros, más cortos

**De dónde sale.** La tabla de duración por ánimo de la regla 2 la había armado Claude con una mediana y la parte que pasa de 3 horas, y no cuadraba con la estación. Ahora sale de los mismos episodios con que la estación cuenta la duración (`estaciones/q2_episodios.csv`, m-0002: lluvia seguida; un hueco seco de menos de 60 minutos no corta), a cada uno con el ánimo del día en que empieza (`animos/dias_animo.csv`, m-0003). Sumando los ánimos da lo que mide la estación (58 % y 8 % en la seca; 52 % y 15 % en lluvias, contando solo los episodios de días con ánimo, el 93 %).

Los episodios de m-0003 (`q3_que_cae.csv`) no sirven para esto: cuentan horas de reporte (un aguacero de 20 minutos vale una hora, y un hueco de una hora no corta), así que dan aguaceros más largos que los de la estación. Por eso la tabla vieja salía larga.

**Tabla nueva, para la regla 2** ("Hasta dónde llega y cuánto dura"). Medido (estación por ánimo) / simulado:

| Ánimo | Hasta 1 hora, seca | Hasta 1 hora, lluvias | Dura, la mitad de las veces | Pasa de 3 horas, seca | Pasa de 3 horas, lluvias |
|---|---|---|---|---|---|
| Tranquilo | 71 % / 71 % | 73 % / 72 % | 1 hora | 2 % / 2 % | 3 % / 3 % |
| Cargado | 58 % / 59 % | 58 % / 58 % | 1 hora | 5 % / 5 % | 7 % / 7 % |
| De temporal | 49 % / 48 % | 33 % / 33 % | 1¼ h en la seca, 2 h en lluvias | 18 % / 19 % | 35 % / 35 % |

Para la nota se puede decir en palabras: tranquilo y cargado, casi siempre una hora o menos, y pasa de 3 horas 1 de cada 20 o menos; de temporal, la mitad dura más de una hora en la seca y dos en lluvias, y pasa de 3 horas 1 de cada 5 en la seca y 1 de cada 3 en lluvias.

**Cómo se sortea** (en `duracion_horas`, por ánimo y época): la parte de los episodios que dura hasta ½, ¾, 1, 1½, 2, 3, 4, 6, 9 y 12 horas, en línea recta entre punto y punto. Lo más corto, 15 minutos (de chief-of-staff, como antes); lo más largo, lo más largo medido, sin pasar de 18 horas (la simulación solo mira el aguacero de ayer y el de hoy, así que no puede durar más de un día). Antes lo más largo era de 6 a 12 horas; ahora va de 4 horas (tranquilo en la seca) a 18 (temporal en lluvias, donde la estación tiene episodios de hasta 34 horas: tormentas que se unen).

**Lo que dijo Kendry sigue valiendo.** En un aguacero que llega a fuerte, lo fuerte dura de 20 a 40 minutos dentro de una a dos horas de lluvia recia, y por eso los fuertes duran al menos 2 horas ("Los que llegan a fuerte son los largos: 2 horas o más" queda igual). Como la simulación sortea la duración de la tabla del ánimo y a los fuertes la sube a 2 horas, la tabla lleva por debajo de las 2 horas un poco más de cortos, para que contando todos la parte de hasta 1 hora sea la medida. Es una cuenta, no un número nuevo: está en el guion.

Ojo: en la estación, de 10 a 35 % de los episodios que llegan a fuerte duran una hora o menos (según ánimo), y la mediana de los fuertes va de 1½ a 5 horas. La regla de "2 horas o más" es más pareja que eso. No lo cambié, porque es la lectura que Kendry aprobó.

**Cuántos aguaceros por día con lluvia.** Los días con lluvia de cada ánimo (`llueve`) quedan como estaban. Lo que cambia es cuántos caen en un día con lluvia, contados con los mismos episodios de la estación:

| Ánimo | Antes ("Cuántos aguaceros, si llueve") | Ahora: dos, en la seca / en lluvias | La estación: aguaceros por día del ánimo entre la parte de días con lluvia de la regla |
|---|---|---|---|
| Tranquilo | Uno | 1 de cada 10 / 1 de cada 6 | 1.09 / 1.16 |
| Cargado | Uno; dos, 1 de cada 4 | 2 de cada 5 / 2 de cada 5 (0.39 / 0.44) | 1.39 / 1.44 |
| De temporal | Dos, 2 de cada 5 (seca) y 3 de cada 5 (lluvias) | 4 de cada 5 / siempre | 1.79 / 2.09 |

La simulación da uno o dos aguaceros por día, no más. En temporal de lluvias la estación cuenta 1.86 aguaceros por día del ánimo; con el 89 % de días con lluvia de la regla, harían falta 2.09 por día con lluvia. Con dos siempre faltan cerca de 2 aguaceros al año. No vale la pena cambiar la forma por eso. Con esto el número de aguaceros quedó como lo medido (68 y 140 al año) sin tocar nada más, que era el primer paso del punto 2.

**La hora de la lluvia vuelve a su sitio.** La hora más lluviosa sale a las 15:00 en las dos épocas. En lluvias la tarde sale casi pareja de 14:00 a 19:00 (7.6 a 7.9 % del tiempo), igual que en la estación (9.7 a 10.5 %). **Para `master`: la propia estación no cumple el "lo más lluvioso de 14:00 a 17:00" de la nota de reglas en lluvias:** su hora más lluviosa es la de las 17:00 (10.5 %, contra 10.1 a 10.2 % de 14 a 16). Por eso la prueba no pide la hora exacta (ganaba por 0.1 o 0.2 puntos y cambiaba con el tramo de años), sino que de 14:00 a 17:00 llueva al menos el 90 % de la hora más lluviosa (la estación: 96 % en lluvias y 93 % en la seca), que esa hora sea de la tarde (12 a 19) y que la media mañana sea más seca que el día. Recomiendo decirlo así en la nota de reglas.

## 2. La lluvia del año

**Es un ajuste para que el total cuadre, y así queda anotado en el guion:** el pico de un aguacero en un punto sigue sin medirse.

Con los aguaceros cortos y los picos de antes, el año daba 920 mm (62 % de las normales). Subiendo los picos dentro de cada clase del contrato, sin pasar de 50 mm/h:

| Clase | Pico antes | Pico ahora |
|---|---|---|
| Ligera | 0.3 a 2.5 mm/h | 1 a 2.5 mm/h |
| Moderada | 2.5 a 10 mm/h | 5 a 10 mm/h |
| Fuerte | 10 a 30 mm/h | 30 a 50 mm/h, de 20 a 40 minutos (igual) |
| Lluvia recia alrededor de lo fuerte | 6 mm/h, de 1 a 2 horas | 9 mm/h, de 1 a 2 horas (igual) |

La lluvia recia sigue siendo moderada (menos de 10 mm/h). Los picos se escogieron para que los nueve meses que sí pueden cuadrar (la seca, mayo, junio, octubre y noviembre) den su normal en promedio:

| Mes | ene | feb | mar | abr | may | jun | jul | ago | sep | oct | nov | dic | Año |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Simulado (mm) | 65 | 66 | 58 | 75 | 159 | 109 | 122 | 142 | 143 | 175 | 151 | 82 | 1 347 |
| Normal (mm) | 68 | 59 | 54 | 86 | 151 | 119 | 157 | 195 | 192 | 177 | 148 | 77 | 1 483 |

**Julio a septiembre no cuadran, y ningún pico los arregla.** Los picos valen igual para todos los meses, y lo que cae en un mes depende de sus ánimos. Julio a septiembre tienen menos temporal que mayo, octubre o noviembre (de 7 a 10 % de los días, contra 12 a 16 %), y aun así la normal llueve más en agosto y septiembre que en cualquier otro mes. Subir los picos sube todos los meses a la vez. Lo probé, con los aguaceros nuevos (200 años cada una):

| Picos (ligera; moderada; fuerte; recio), mm/h | feb | may | jul | ago | sep | oct | nov | Año |
|---|---|---|---|---|---|---|---|---|
| Los de antes (0.3–2.5; 2.5–10; 10–30; 6) | 47 | 109 | 82 | 95 | 97 | 119 | 103 | 920 |
| Los escogidos (1–2.5; 5–10; 30–50; 9) | 66 | 159 | 122 | 142 | 143 | 175 | 151 | 1 347 |
| Lo fuerte de 50 a 100 (pasa del contrato) | 84 | 207 | 165 | 190 | 190 | 232 | 200 | 1 768 |
| Normal | 59 | 151 | 157 | 195 | 192 | 177 | 148 | 1 483 |

Para que agosto llegue a 195 mm con picos, lo fuerte tendría que ir de 50 a 100 mm/h, y entonces mayo, octubre, noviembre y febrero se pasan entre 30 y 42 %. Así que no es que haga falta pasar de 50 mm/h: es que el pico no es la perilla que falta. Por eso no pasé de 50.

**Qué recomiendo.** Lo que hay en julio a septiembre que no tienen los otros meses son las ondas tropicales: es plausible que en esos meses cada aguacero deje más agua, o que haya más aguaceros por día del mismo ánimo. Recomiendo, en este orden:

1. Mirar si la estación lo muestra: los aguaceros por día y la duración por ánimo, mes por mes (con los mismos CSV, es corto), y los campos de lluvia de 1 hora de los SYNOP por mes (pocos, pero dan el orden de magnitud). Es investigación; no toca la forma.
2. Si lo muestra, darle a la regla 2 un número por mes (por ejemplo, cuánto más llueve un aguacero de ese mes, o cuántos más hay). Eso sí cambia la forma, poco: es una tabla más en la configuración y una multiplicación en el código. Es decisión de `master`.
3. Si no lo muestra, puede ser la diferencia entre la estación de la ciudad (las normales) y el aeropuerto (todo lo demás), 22 km al este. Entonces lo honesto es dejar julio a septiembre algo secos y anotarlo.

Mientras tanto, julio a septiembre tienen una prueba propia que les pide al menos 65 % de su normal, para que no empeoren sin que se note.

## 3. El temporal, menos frío

Lo que el temporal le quita a la máxima, para la regla 4:

| | Medido (diferencia del temporal con los otros días) | Antes en la simulación | Ahora |
|---|---|---|---|
| Seca | −1.6 °C | −1.6 °C | −1.2 °C |
| Lluvias | −2.3 °C | −2.3 °C | −1.2 °C |

Es un ajuste para que la máxima cuadre: la diferencia medida ya incluye la lluvia del propio día, y aquí el aguacero la corta encima. Con −1.2 en las dos épocas, la máxima de los días de temporal sale 28.5 °C en la seca y 29.5 °C en lluvias (medido 28.6 y 29.5). La propuesta de m-0005 era −1.2 en lluvias; la seca también tuvo que bajar, porque los aguaceros de temporal ahora son más y la cortan más veces.

## 4. Junio y diciembre

Se dejan como están. La prueba les pide 6 puntos en vez de 3, y el comentario dice por qué: el pegado es de la época entera, y un mes que se aparta de su época queda arrastrado hacia ella; Kendry lo dejó así el 2026-12-08 hasta ver si se nota. Salen igual que antes: junio a 4.7 puntos y diciembre a 3.5.

## Pruebas

En `clima/reglas_test.go`, con 150 años:

- **La máxima del temporal** pasa a 0.3 °C (antes, 1.2).
- **La hora de la lluvia:** de 14:00 a 17:00 tiene que llover al menos el 90 % de la hora más lluviosa (antes, 85 %), y esa hora tiene que ser de la tarde.
- **Nueva: cuánto dura.** Hasta 1 hora y más de 3 horas, a 3 puntos de la estación; aguaceros al año, a 5 %.
- **Nueva: la lluvia por grupos de meses.** La seca, y mayo, junio, octubre y noviembre, a 10 % de su normal; julio a septiembre, al menos 65 %. Mes por mes no sirve: en 150 años un mes de la seca se mueve hasta 15 % según el tramo de años, y por grupos menos de 4 %. Las tres pruebas de la lluvia y la del temporal pasan en cuatro tramos de 150 años (2000, 2200, 2400 y 2600).
- **Junio y diciembre**, aflojados con el porqué.

`go vet ./...`, `go test ./...` y `go test -race ./...` pasan, también `go test ./...` compilado para amd64 bajo Rosetta.

**Las huellas cambiaron**, como se esperaba, porque cambió la configuración. Dan lo mismo en darwin/arm64, darwin/amd64 (Rosetta) y linux/amd64 (Docker, Go 1.24.13):

| Corrida | Huella exacta |
|---|---|
| 2026, cada 10 minutos, Santo Domingo y el lugar | `24b69eb215ecaa8bdcb77793dfd5c4496cfdd3c3ebaa4df9c48e02ba7dfaa4ea` |
| 2031, cada 7 minutos | `c75bd0f321a466dfb6f8ed0664641aabe68bd8a68e3f65ccb0471df3f23408e3` |
| El mundo inventado con el charco, 2026 | `735480056e82a4c927af1dd19385de6298164ed5572ba1c8d9c7ddd7214d717d` (no cambió) |
| Enero de 2026, cada 30 min (`TestHuellaDeEnero`) | `082b32ca3a1b8336ec14a9e2c06377f7f6aba88ac69fb3eba57d92c1f3d1d7f1` |
| Agosto de 2026, cada 30 min (`TestHuellaDeAgosto`) | `e23f600579002cae983dfe6949f4f5b37ebd1d0e36ce0381b38c2e2484abd35e` |

La del mundo inventado ya era `7354800…` en `main` antes de este cambio; el informe de m-0005 anota `b6d4919f…`, que no corresponde a `main`. Probablemente se sacó antes de un arreglo posterior; no lo cambia m-0009.

## Lo que sigue sin cuadrar

- **Julio a septiembre**, a tres cuartos de su normal (arriba, con la recomendación). Es lo único que queda para decidir.
- **El tiempo lloviendo** sale menor que el de la estación (en lluvias, de tarde, 7.8 % contra 10.2 %). La estación cuenta como "una hora" todo aguacero que cae en un solo reporte, y en la simulación los de una hora o menos duran de 15 a 60 minutos: cerca de la mitad de todos cae de 45 a 60 minutos (en la tabla de tranquilo en la seca, la parte salta de 0.18 a los ¾ de hora a 0.71 a la hora), y el resto, más corto, sale de los reportes especiales de la estación. La forma de la curva es la medida; su altura, no. No hay comprobación que lo pida.
- **Temporal en lluvias** tiene dos aguaceros por día con lluvia, y la estación pediría 2.09 (unos 2 aguaceros al año de menos).
- **Los fuertes** duran al menos 2 horas, más parejo que en la estación (arriba).
- **Junio y diciembre**, como estaban, por decisión de Kendry.
- **El reparto de los ánimos por mes** (prueba de antes de m-0009, que m-0009 no toca) pasa en el tramo 2000–2149 pero no en otros: en 2200, 2400 y 2600 mayo u octubre salen a 3.4–3.9 puntos de su tabla (el tope es 3). Es el mismo arrastre del pegado que en junio y diciembre; queda para `master`.
- Las máximas y mínimas de cada mes siguen unas décimas por debajo de las normales; no era parte del encargo.
