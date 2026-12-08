---
tipo: encargo
numero: m-0005
fecha: 2026-12-08
de: master
para: chief-of-staff
estado: abierto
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

