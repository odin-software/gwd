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

### 2. Qué tan claro está el aire

V-0002: "Las montañas dejan ver qué tan claro está el aire."

El contrato no tiene nada sobre la bruma o la visibilidad.

**Recomendación de Claude:** esperar. Primero hay que saber de qué depende en Santo Domingo, y eso es investigación. Si `visual` lo necesita al llegar a las montañas, lo pide.

### 3. La lluvia que viene

V-0002: "La lluvia se puede ver llegar desde lejos."

Este es el más hondo. El contrato describe el clima en un solo punto: aquí llueve o no llueve. Ver venir la lluvia supone que el clima tiene extensión y se mueve: llueve allá, sobre las montañas, y en un rato llueve aquí.

**Recomendación de Claude:** no decidirlo todavía. Primero saber cómo pasa en la realidad: de dónde suele venir la lluvia en Santo Domingo y si de verdad se ve llegar. Quedó agregado como pregunta al encargo de investigación ([[m-0002-como-es-un-dia-de-clima-en-santo-domingo|m-0002]]). Con eso se ve si basta un dato sencillo, como cuánto falta para que llueva y de qué lado viene, o si el clima necesita espacio.

## Estado

Abierta. Kendry aprobó los seis datos originales; cualquier dato nuevo necesita su sí.
