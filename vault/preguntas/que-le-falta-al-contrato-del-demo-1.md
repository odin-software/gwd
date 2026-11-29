---
tipo: pregunta
fecha: 2026-11-29
estado: abierta
planteo: Claude, al leer las decisiones de `visual`
---

# ¿Qué le falta al contrato del Demo 1?

## De dónde sale

El [[demo-01-contrato|contrato del Demo 1]] tiene ocho valores. La sesión `visual` decidió con Kendry cómo se mira el demo: desde una azotea, al norte, con las montañas al fondo ([[v-0002-el-encuadre-del-demo-1|V-0002]]). Al leer el porqué de esa decisión, `master` vio tres cosas que la imagen quiere mostrar y que el contrato hoy no deja.

`visual` no las ha pedido todavía. Esto es lo que el demo quería descubrir: qué datos necesita de verdad una vista.

## Las tres cosas

### 1. Qué tan mojado está todo

V-0002: "El pretil se moja, se seca y cambia con la luz siempre en el mismo sitio."

El contrato dice con qué fuerza llueve ahora. No dice qué tan mojado quedó el suelo después de que escampó. Para saberlo hay que recordar: se moja con la lluvia y se va secando con el sol, el viento y el tiempo.

Eso es un estado. Según la raya del [[decorado|decorado]], no puede vivir en la vista.

**Recomendación de Claude:** agregar un dato `mojado`, de 0 a 1, que lo deje el clima. Es poco, se ve mucho y es justo "una capa por debajo de lo que se ve".

#### Kendry dijo que sí, y preguntó qué es lo que queda mojado

> "Sí, perfecto, pero no le llego bien a qué sería lo que queda 'mojado' si tenemos dos sistemas. ¿Me explicas?"

La pregunta destapó un atajo de Claude. Decir que `mojado` "lo deja el clima" no cuadra: el clima es lo que pasa en el cielo. Lo que queda mojado es el lugar: el pretil, los techos, la calle. Y en el demo no hay ningún sistema que sea el lugar.

Dos formas de resolverlo:

- **El atajo.** El clima recuerda cuánto ha llovido hace poco y deja `mojado` como un número para "todo lo que está a la intemperie". Siguen siendo dos sistemas. Funciona, pero el clima queda cargando algo que no es suyo.
- **Un tercer sistema, el suelo.** Es el lugar a la intemperie. Lee la lluvia, el sol y el viento que otros dejan, y lleva la cuenta de qué tan mojado está. Deja un solo dato: `mojado`.

Con el suelo, los sistemas quedan en fila, y ninguno conoce al que viene después:

| Sistema | Lee | Deja |
|---|---|---|
| Tiempo | Nada | `momento`, el sol |
| Clima | El tiempo | `lluvia`, `nubes`, `temperatura`, el viento |
| Suelo | La lluvia, el sol, el viento | `mojado` |

**Recomendación de Claude:** el tercer sistema, dentro del mismo Demo 1.

- Es el modelo honesto: lo mojado es del lugar, no del cielo.
- Es mínimo: un número y una regla. Sube cuando llueve; baja con el sol, el viento y el paso de las horas.
- Prueba justo lo que queríamos probar con un segundo demo, "algo que viva bajo ese clima sin que el clima lo conozca", casi sin costo.
- En el Demo 1 el suelo es un solo valor para todo el lugar. En un mundo de verdad sería un mapa, con partes mojadas y partes secas bajo techo. Es lo que el SimCity original y GlassBox llaman un mapa ([[simcity|SimCity]]).

Sin decidir cuál de las dos.

### 2. Qué tan claro está el aire

V-0002: "Las montañas dejan ver qué tan claro está el aire."

El contrato no tiene nada sobre la bruma o la visibilidad.

**Recomendación de Claude:** esperar. Primero hay que saber de qué depende en Santo Domingo, y eso es investigación. Si `visual` lo necesita al llegar a las montañas, lo pide.

### 3. La lluvia que viene

V-0002: "La lluvia se puede ver llegar desde lejos."

Este es el más hondo. El contrato describe el clima en un solo punto: aquí llueve o no llueve. Ver venir la lluvia supone que el clima tiene extensión y se mueve: llueve allá, sobre las montañas, y en un rato llueve aquí.

**Recomendación de Claude:** no decidirlo todavía. Primero saber cómo pasa en la realidad: de dónde suele venir la lluvia en Santo Domingo y si de verdad se ve llegar. Quedó agregado como pregunta al encargo de investigación ([[m-0002-como-es-un-dia-de-clima-en-santo-domingo|m-0002]]). Con eso se ve si basta un dato sencillo, como cuánto falta para que llueva y de qué lado viene, o si el clima necesita espacio.

#### Lo que va diciendo la investigación

Adelantos del encargo m-0002, del 29 de noviembre de 2026. Falta la síntesis.

- **Sí se ve llegar, a veces.** En 21 años de partes del aeropuerto Las Américas, en unos 4 de cada 10 aguaceros ya había un chubasco anotado "en las cercanías" antes de que lloviera, típicamente una hora y media antes ([[estaciones|informe de estaciones]], pregunta 8).
- **De tarde, los nubarrones crecen tierra adentro**, al norte, noreste y noroeste. De noche y de mañana, sobre el mar.
- **Los datos no dicen hacia dónde se mueven las tormentas.**
- **Muchas de las que se ven lejos no llegan.** Una celda de tormenta vive entre 30 y 60 minutos; la que llueve aquí suele ser una nueva que nace cerca ([[literatura|informe de literatura]], pregunta 8; estimación sin verificar).

Lectura de Claude: apunta a que basta algo sencillo. No hace falta que el clima tenga un mapa con tormentas que viajan. Alcanzaría con que el clima deje, además de la lluvia de aquí, cómo se ve el cielo a lo lejos: si hay nubarrones o cortinas de lluvia, y hacia qué lado. Sin decidir hasta leer la síntesis.

## Estado

Abierta. Kendry aprobó los seis datos originales; cualquier dato nuevo necesita su sí.
