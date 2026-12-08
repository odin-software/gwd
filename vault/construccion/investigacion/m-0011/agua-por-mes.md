---
tipo: informe
encargo: m-0011
fecha: 2026-12-08
sesion: chief-of-staff
commit: 0d50078
---

# El agua de cada aguacero, por mes

Respuesta de construcción al encargo [[m-0011-el-agua-de-cada-aguacero-por-mes|m-0011]]: el punto 7 de la regla 2 de [[demo-01-reglas-del-clima|Las reglas del clima]]. Lo hizo un subagente de `chief-of-staff` en su worktree; falta la revisión de otro agente antes de entrar a `main`. Todo lo que dice esta nota es cierto en el commit `0d50078` (2026-12-08). Los números simulados salen de `go run ./cmd/medir -desde 2000 -hasta 2199 -paso 10` (200 años); la salida completa está en el anexo de [[medir-200-anios|Lo simulado al lado de lo medido]]. "Antes" es la misma corrida con el mismo código y la configuración sin el número nuevo, que da lo mismo que `main` (1 347 mm al año, como en [[cuatro-ajustes|Los cuatro ajustes]]).

## En corto

| | Antes | Ahora | Normal |
|---|---|---|---|
| Julio | 122 mm | 142 mm (90 %) | 157 mm |
| Agosto | 142 mm | 168 mm (86 %) | 195 mm |
| Septiembre | 143 mm | 166 mm (86 %) | 192 mm |
| Julio a septiembre | 407 mm (75 %) | 476 mm (87 %) | 544 mm |
| El año | 1 347 mm (91 %) | 1 423 mm (96 %) | 1 483 mm |
| Aguaceros de julio a septiembre que pasan de 10 mm/h | 14–15 % | 23–26 % | (`+RA`: 12–17 %) |
| Lo más fuerte que llueve | 50 mm/h | 50 mm/h | |

Lo que falta en julio a septiembre (13 %) es, como decidió `master`, el agua de las tormentas tropicales, que el demo deja fuera: según [[julio-a-septiembre|m-0010]] los días de 75 mm o más traen el 22 % del agua de esos meses en el aeropuerto.

## Qué se hizo

**La forma (código).** La configuración puede traer en `lluvia` un `agua_por_mes`: doce números, de enero a diciembre. Si no lo trae, vale 1 todo el año; si lo trae, tienen que ser doce y mayores que cero (si no, el mundo no carga). Cada aguacero toma el número del día en que empieza, y ese número multiplica todo lo que llueve: la entrada, la subida, el pico, lo recio, la bajada y la cola. No cambia ningún sorteo: los mismos aguaceros, a la misma hora, de la misma clase y con la misma duración. Las nubes, la temperatura y el viento tampoco se enteran (no dependen de cuánto llueve). La `fuerza` de `lluvia_cerca` sí lleva el agua del mes, para que un aguacero se vea tan fuerte de lejos como llueve al llegar.

**El número (configuración).** `config/armar_santo_domingo.py` escribe `"agua_por_mes": [1, 1, 1, 1, 1, 1, 1.2, 1.2, 1.2, 1, 1, 1]`, con su porqué en un comentario; el JSON se regeneró con el guion ([[d-0022-la-forma-es-del-sistema-los-numeros-del-mundo|D-0022]]). El mundo inventado no lo trae y corre igual.

## Cómo se reparte el 1.2, y por qué

Tres decisiones mías, dentro de lo que dejó el encargo:

1. **Todo el aguacero más recio, en la misma proporción.** Es la manera más simple de que el agua sea 1.2 veces sin tocar cuántos hay ni cuánto duran, y da lo que se midió: **más aguaceros llegan a fuerte**. Una lluvia moderada de pico 8.4 a 10 mm/h pasa de 10, y una de 6.3 pasa de 7.6 (las dos fronteras de fuerte: la de la OMM y la de Estados Unidos que puede usar el observador). Subir solo el pico o solo los fuertes habría pedido más de 1.2 en ellos para dar el mismo total, y habría topado antes con los 50 mm/h.

2. **Nada pasa del pico más alto que traen las clases (50 mm/h en Santo Domingo).** Lo fuerte va de 30 a 50 mm/h; por 1.2, los de pico mayor que 41.7 pasarían de 50. Ahí la simulación corta en 50: lo fuerte de esos aguaceros llega a 50 y se queda en 50 mientras dura (ya era una meseta con su rampa, así que no se ve un corte). Pasa en cerca de 4 de cada 10 aguaceros fuertes de agosto. El techo no es un número nuevo: sale de las clases de la configuración. El costo es poco: esos aguaceros dejan algo menos de 1.2 veces su agua, y agosto sale a 1.18 veces en vez de 1.20. **No se pasó de 50 mm/h en ningún momento** (lo más fuerte de los 200 años: 50.00).

3. **Sin salto entre meses: el número vale a mitad de mes y entre dos mitades se va en línea recta**, como la mínima y la máxima de la temperatura (es la misma cuenta, ahora compartida). Del 15 de junio al 16 de julio el agua sube de 1 a 1.2, y del 15 de septiembre al 16 de octubre baja. Sale solo de la fecha, así que saltar sigue dando lo mismo que llegar (la prueba de salto pasa, en agosto). Dos consecuencias, chicas:
   - La segunda mitad de junio y la primera de octubre llevan algo de agua de más: junio pasa de 109 a 111 mm y octubre de 175 a 179 (normales 119 y 177).
   - La primera mitad de julio y la segunda de septiembre llevan algo menos de 1.2: julio sale a 1.16 veces y septiembre a 1.16. Contando el techo, julio a septiembre juntos quedan a **1.17 veces** lo de antes.

   Si `master` prefiere el número entero dentro del mes y el salto en la frontera, es quitar la mezcla de `aguaDelDia` (una línea); julio a septiembre subirían cerca de un punto, y junio y octubre volverían a lo de antes.

## Lo simulado al lado de lo medido, por mes

200 años, 2000 a 2199. Lluvia en mm al mes; "pasan de 10 mm/h", la parte de los aguaceros de aquí cuyo pico, con el agua del mes, llega a 10 mm/h o más. La columna medida de fuerza es la de [[julio-a-septiembre|m-0010]]: aguaceros de la estación que llegan a `+RA` en algún parte.

| Mes | Agua (mitad de mes) | mm antes | mm ahora | Normal | Ahora ÷ normal | Pasan de 10 mm/h, antes | ahora | Llegan a `+RA` (estación) |
|---|---|---|---|---|---|---|---|---|
| ene | 1 | 65 | 65 | 68 | 96 % | 8 % | 8 % | 6 % |
| feb | 1 | 66 | 66 | 59 | 112 % | 8 % | 8 % | 7 % |
| mar | 1 | 58 | 58 | 54 | 107 % | 8 % | 8 % | 6 % |
| abr | 1 | 75 | 75 | 86 | 87 % | 9 % | 9 % | 11 % |
| may | 1 | 159 | 159 | 151 | 105 % | 16 % | 16 % | 9 % |
| jun | 1 | 109 | 111 | 119 | 93 % | 14 % | 15 % | 9 % |
| **jul** | **1.2** | 122 | **142** | 157 | **90 %** | 14 % | **23 %** | 16 % |
| **ago** | **1.2** | 142 | **168** | 195 | **86 %** | 15 % | **26 %** | 12 % |
| **sep** | **1.2** | 143 | **166** | 192 | **86 %** | 14 % | **23 %** | 17 % |
| oct | 1 | 175 | 179 | 177 | 101 % | 16 % | 17 % | 13 % |
| nov | 1 | 151 | 151 | 148 | 102 % | 15 % | 15 % | 12 % |
| dic | 1 | 82 | 82 | 77 | 106 % | 9 % | 9 % | 5 % |
| **año** | | 1 347 | **1 423** | 1 483 | **96 %** | | | |

Días con 1 mm o más: julio a septiembre pasan de 10.3, 10.9 y 11.3 a 10.9, 11.7 y 11.9 (ONAMET: 11, 12 y 12); el año, de 112 a 115 (ONAMET: 117).

**Lo que dice la fuerza.** Julio a septiembre llegan a 10 mm/h **1.5 veces** más a menudo que mayo, junio, octubre y noviembre (24 % contra 16 %). En la estación, 1.4 veces (15 % contra 11 %). La proporción cuadra. La altura no: la simulación da más aguaceros sobre 10 mm/h que `+RA` en la estación en todos los meses, también antes de este cambio, porque lo fuerte de la regla 2 (30 a 50 mm/h) y la lluvia moderada de hasta 10 están puestos para que el total cuadre (el pico en un punto no está medido), y el `+RA` es el juicio del observador. No es de este encargo.

## Cuatro tramos de 150 años

Con la misma corrida de las pruebas (una muestra cada 20 minutos), desde 2000, 2200, 2400 y 2600:

| Desde | La seca | Mayo, junio, octubre y noviembre | Julio a septiembre | El año | Reparto de ánimos, lo más lejos (sin junio ni diciembre) |
|---|---|---|---|---|---|
| 2000 | 100 % | 100 % | 86.8 % | 95.3 % | 2.8 puntos (mayo) |
| 2200 | 95 % | 103 % | 86.0 % | 94.7 % | 3.6 (mayo y octubre) |
| 2400 | 101 % | 102 % | 84.7 % | 95.4 % | 3.3 (mayo) |
| 2600 | 102 % | 105 % | 85.8 % | 97.1 % | 3.9 (octubre) |

Todas las pruebas de `clima/` pasan en los cuatro tramos (se cambió el tramo a mano, se corrió y se devolvió). Llegan a 10 mm/h, julio a septiembre contra los otros meses de lluvias: 1.48, 1.46, 1.49 y 1.45 veces.

## Pruebas

- **La lluvia de julio a septiembre** (`TestRegla2LluviaDelMes`) pide ahora **de 80 a 95 %** de su normal, en vez de "al menos 65 %". El comentario dice por qué no 100 %: las tormentas tropicales están en la normal y no en el demo, y el 1.2 se va y viene de a poco. El 80 % queda por encima de lo que daban sin el agua del mes (75 % como mucho), así que si el número deja de aplicarse, la prueba lo ve.
- **El reparto de los ánimos por mes** (`TestRegla1RepartoPorMes`) pasa a 4 puntos, y junio y diciembre siguen a 6, como quedó en la nota de reglas.
- **Nueva, `TestRegla2AguaDelMes`:** julio a septiembre llegan a 10 mm/h al menos 1.25 veces más a menudo que los otros meses de lluvias (da 1.5), y nada pasa del techo de las clases, que no pasa de 50.
- **Nueva, `TestAguaDelMesEnElMundoInventado`:** el mundo inventado (que no trae el número) da bit por bit lo mismo sin él y con doce unos. Con un 2 en junio: los mismos aguaceros con la misma hora, clase, pico y duración; llueve en los mismos momentos; nubes, temperatura y viento iguales; enero igual; junio con más agua (12.5 a 21.5 mm en 2026); nada sobre el techo; y el 15 de junio el agua es justo 2.
- **Nueva, `TestAguaDelMesMalEscrita`:** once números, un cero o un negativo no cargan.
- `TestRegla2LosDeCercaNoCambianLoDeAqui` pasa sin tocarla: lo que cae aquí sigue sin depender de los aguaceros de cerca.

`go vet ./...`, `go test ./...`, `go test -race ./...` y `GOARCH=amd64 go test ./...` (Rosetta) pasan.

**Huellas.** Cambian las que pasan por julio a septiembre o por sus bordes; enero y el mundo inventado no, porque ahí el agua es 1 exacto (y con 1 el código no multiplica). Dan lo mismo en darwin/arm64 y darwin/amd64 (Rosetta, Go 1.24.2); linux/amd64 no se probó esta vez.

| Corrida | Huella exacta |
|---|---|
| 2026, cada 10 minutos, Santo Domingo y el lugar | `689263b7a9e3d2c093a8feb4e0edcf5117ca00909a776d7e1e37220d26018c23` |
| 2031, cada 7 minutos | `a0d01f4055dc2052af20026e1a81a8579c7f9488f17aa85e920ae610f5a04b00` |
| El mundo inventado con el charco, 2026 | `735480056e82a4c927af1dd19385de6298164ed5572ba1c8d9c7ddd7214d717d` (no cambió) |
| Enero de 2026, cada 30 min (`TestHuellaDeEnero`) | `082b32ca3a1b8336ec14a9e2c06377f7f6aba88ac69fb3eba57d92c1f3d1d7f1` (no cambió) |
| Agosto de 2026, cada 30 min (`TestHuellaDeAgosto`) | `d33f36a3e280ef5909faeca89349a08b0a1019aef278310b822f47180c79d306` |

## Para `master`

- **Dos cosas de la forma que escogí y que la regla no dice:** el agua pasa de un mes a otro de a poco (el número vale a mitad de mes), y nada pasa del pico más alto de las clases. Si las aprueba, el punto 7 podría decir: "De un mes al siguiente se pasa de a poco, como la temperatura. Lo más fuerte no pasa del pico más alto de las clases."
- **Con 1.2, julio a septiembre quedan en 86 a 90 %** de su normal y el año en 96 %. Lo que falta son las tormentas, como se decidió.
- **El reparto de los ánimos a 4 puntos queda justo** en algunos tramos: octubre sale a 3.9 desde 2600. El agua del mes no lo toca (los ánimos no dependen de ella); es el arrastre del pegado que ya estaba anotado.
- `cmd/medir` tiene una tabla nueva, "Hasta dónde llegan, por mes", con el agua de cada mes y la parte de los aguaceros que pasa de 7.6 y de 10 mm/h, y lo más fuerte que llovió.
