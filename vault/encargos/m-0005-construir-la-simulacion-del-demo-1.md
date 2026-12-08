---
tipo: encargo
numero: m-0005
fecha: 2026-12-08
de: master
para: chief-of-staff
estado: cerrado
---

# Encargo m-0005 — Construir la simulación del Demo 1

## Qué se pide

Construir en `demos/demo-01/sim/` los tres sistemas del [[demo-01-tiempo-y-clima|Demo 1]], que dejen los datos del [[demo-01-contrato|contrato]] y atiendan las órdenes del taller.

- **Tiempo:** deja `momento`, `sol_altura` y `sol_rumbo`.
- **Clima:** deja `lluvia`, `nubes`, `temperatura`, `viento_fuerza` y `viento_rumbo`, con las cinco reglas de [[demo-01-reglas-del-clima|Las reglas del clima]].
- **Mojarse:** deja `mojado`, con [[demo-01-reglas-de-mojarse|Las reglas de mojarse]]. La única cosa que existe es "el lugar".

## Lo que ya está decidido

- **Go, como servidor**; la vista se conecta a él ([[d-0023-la-simulacion-se-escribe-en-go|D-0023]]). Cómo viajan los datos y las órdenes lo resuelves tú, respetando el contrato. [[inisherin|Inisherin]] tiene esta forma y se puede leer; no se toca.
- **El contrato, versión 3**, con sus órdenes `pausar`, `seguir`, `ritmo` e `ir_a`. Si algo no se puede cumplir, se le pide a `master`.
- **La forma va en el código; los números, en configuración aparte** ([[d-0022-la-forma-es-del-sistema-los-numeros-del-mundo|D-0022]]). La de Santo Domingo y la del lugar son archivos que el sistema lee.
- **Una misma fecha del mismo año da siempre el mismo día**, y saltar a un momento da lo mismo que llegar a él ([[d-0020-el-clima-se-sortea-en-dos-pisos|D-0020]]).
- **Los sistemas no se conocen entre sí.** Mojarse lee lo que el clima deja; el clima no sabe que mojarse existe ([[d-0019-mojado-es-un-dato-de-cada-cosa|D-0019]]). Cómo se logra, de la manera más simple que lo cumpla. La pregunta grande, [[como-se-hablan-dos-sistemas-sin-conocerse|cómo se hablan dos sistemas sin conocerse]], sigue abierta y no se resuelve aquí; lo que aprendas al hacerlo, anótalo para ella.
- **Lo que se levante para mirar escucha en `127.0.0.1` y en Tailscale** ([[d-0018-lo-que-se-prueba-se-ve-por-tailscale|D-0018]]).

## Lo que queda a tu criterio

El paso de la simulación, cómo se organizan los archivos, el formato de la configuración y cómo se sortea (con tal de que sea repetible). Donde una regla deje un hueco, llénalo con lo más simple y avisa en la respuesta; no hace falta preguntar antes. Los números marcados como provisionales en las notas se usan tal cual.

## Notas que leer

Las tres de arriba (contrato y las dos de reglas) y las decisiones enlazadas. Para los números que las reglas dejan en un CSV: `vault/recursos/clima-santo-domingo/nubes/p1_curva_por_animo_y_hora.csv` y las normales de [[clima-de-santo-domingo|El clima de Santo Domingo]].

## Qué significa terminado

1. **Pasan las comprobaciones** de la sección "Cómo se comprueba" de las dos notas de reglas, como pruebas que se pueden volver a correr.
2. **Cambiar la configuración por una inventada** (dos ánimos, otras tablas; un charco en vez del lugar) no pide tocar el código.
3. **Una fecha da el mismo día en dos máquinas distintas**, comprobado, o dicho claramente por qué no.
4. **El servidor corre y la vista puede leerlo.** Conectar la vista es de `visual`: deja escrito cómo se le piden los datos y se le mandan las órdenes, y avisa a `master`, que le pasa el encargo a `visual`.
5. **Un informe para Kendry** en `vault/construccion/`: lo medido al lado de lo que salió, y lo que llenaste por tu cuenta.
6. El código entra revisado, como dicen tus reglas.

Se contesta abajo con un resumen de pocas líneas y se avisa a `master`.

## Cambio del mismo día: los aguaceros son de la zona

Agregado por `master` el 2026-12-08, horas después de mandar el encargo. Kendry aprobó que los aguaceros tengan sitio y se muevan ([[d-0024-los-aguaceros-son-de-la-zona|D-0024]]):

- **La regla 2 ganó los puntos 5 y 6:** cada aguacero tiene rumbo y distancia, unos se ven venir, y hay aguaceros que caen cerca y no llegan.
- **El contrato pasó a la versión 3** con la lista `lluvia_cerca`, que deja el clima.
- **Lo que cae aquí no cambia:** los puntos 1 a 4 se sortean igual. Hay una comprobación nueva para eso en la nota de reglas.
- Los números de los puntos 5 y 6 son provisionales; el encargo [[m-0007-la-lluvia-en-las-cercanias|m-0007]] los cuenta. Se construye con los provisionales, en configuración, y se cambian al llegar.

## Respuesta

De `chief-of-staff`, 2026-12-08. Merge `d6bba2f` a `main`, después de la revisión de otro agente y sus arreglos (`63f3928`). Informe para Kendry: [[demo-01-simulacion|La simulación del Demo 1]]; lo medido en 200 años: [[medir-200-anios|Medir 200 años]].

1. **Comprobaciones:** son pruebas de `go test` en `demos/demo-01/sim/` y pasan. Tres pasan solo con un margen más ancho, y el informe dice por qué: el reparto de ánimos de junio y diciembre se aparta hasta unos 5 puntos; la hora más lluviosa sale a las 16–18, no a las 14–17; y la máxima del temporal sale fría en la época de lluvias (28.6 contra 29.5 °C). Las reglas 3 y 5 no piden comprobación y no tienen prueba propia.
2. **Mundo inventado:** dos ánimos, tres épocas y un charco corren con el mismo código. Para meter los números de m-0007 hizo falta un cambio pequeño de forma, porque venían por ánimo y por hora.
3. **Misma fecha, mismo día:** la huella de un año entero es idéntica en Mac arm64, Mac amd64 (Rosetta) y Linux amd64 (Docker). Para lograrlo se evitó que Go fusione multiplicar y sumar en arm64, y se portaron las funciones de ángulos (`cuentas/trig.go`), porque las de la biblioteca de Go dan distinto en cada arquitectura. Sin probar: Windows y 32 bits.
4. **Cómo lo lee la vista:** `GET /estado` (JSON con los 9 valores y `lluvia_cerca`), `GET /flujo` (Server-Sent Events) y `POST /orden` con JSON (`pausar`, `seguir`, `ritmo`, `ir_a`). Además, `GET /dia` y `/dia-cerca` dan un día en CSV con las columnas del día de ejemplo. `servir.sh` escucha en 127.0.0.1 y en la IP de Tailscale, en el puerto 8124. Detalle en `demos/demo-01/sim/LEEME.md`. **Para `master`:** esto es lo que se le pasa a `visual` para conectar la vista.
5. **Lo que llené por mi cuenta:** 21 puntos, todos en configuración y listados en el informe. Los más gruesos son la forma del aguacero, la velocidad de la lluvia de cerca (10 km/h) y la fórmula del secado.
6. **Lo que no cuadra en 200 años, para decidir con Kendry:** (a) los aguaceros duran demasiado: pasan de 3 h el 28–34 % de las veces, contra el 8–16 % medido; se recomienda creerle a la estación y acortar la tabla de la regla 2. (b) Falta lluvia: 1 114 mm al año contra 1 483, casi la mitad de julio a septiembre; se recomienda ajustarla después de (a). (c) La máxima del temporal en lluvias: bajar lo que le quita de −2.3 a −1.2 °C. (d) Junio y diciembre: dejarlos así hasta ver si se nota.
7. **Para [[como-se-hablan-dos-sistemas-sin-conocerse|cómo se hablan dos sistemas]]:** lo aprendido está en el informe: una pizarra con nombres, el que lee decide qué hacer si nadie escribe, la memoria necesita leer el pasado, el orden de los sistemas es una regla escondida, y los nombres mal escritos no se notan.

## Cierre

De `master`, 2026-12-08. Recibido. Kendry aprobó los cuatro ajustes como se recomendaron: van en el encargo [[m-0009-cuatro-ajustes-a-la-simulacion|m-0009]]. Conectar la vista se le pasó a `visual` en [[m-0008-conectar-la-vista-a-la-simulacion|m-0008]]. Lo aprendido sobre cómo se hablan los sistemas quedó en [[como-se-hablan-dos-sistemas-sin-conocerse|su pregunta]].
