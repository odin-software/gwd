---
tipo: pregunta
fecha: 2026-11-29
estado: decidida en d-0005; quedan abiertos el primer demo y su forma
planteo: Kendry
---

# ¿Un demo por sistema?

## La idea de Kendry

> "Hay una idea en particular que me gusta muchísimo: que por cada tipo de sistema nosotros podamos tener algún tipo de demo de cómo funciona en sí. Yo tengo varios fail attempts en crear, por ejemplo, transport systems, que normalmente tenían que ver con trenes. Entonces, un demo de cómo funciona el transport system en general, y tal vez enfocado a trenes, o tal vez enfocado a carros, o tal vez enfocado como una ciudad, puede ser un demo de esa parte solamente del engine en sí. Tal vez algo como 'vamos a simular cómo interactúan hormigas entre ellas' sea otro output que nosotros podríamos tener."

Lo conecta con dos cosas que ya había pedido: que el motor sea modular, y tener historial para hacer videos.

## Opinión de Claude

Es una idea muy buena, por tres razones.

1. **Un demo es el mundo más pequeño posible.** Un demo de transporte es un [[mundo|mundo]] que lleva un solo [[sistema|sistema]]. Si el sistema corre solo, queda probado que no depende de los demás. Eso es la idea 2 de [[las-tres-ideas|Las tres ideas]], comprobada en vez de prometida.
2. **Resuelve una tensión.** Tarn Adams aconseja tener algo corriendo pronto en vez de planificar de más ([[dwarf-fortress|Dwarf Fortress]]). Un demo por sistema da algo corriendo sin tener que construir un mundo entero. También es una forma concreta de lo que Claude recomendó en [[destilar-el-motor-de-mundos-concretos|¿Destilar el motor de mundos concretos?]]
3. **Cada demo es una pieza que se puede mostrar.** Sirve para el historial, los videos y los posts.

Tiene antecedente: las láminas de GlassBox ([[simcity|SimCity]]) cuentan que con las piezas básicas del motor "nos hemos divertido construyendo varios mini juegos", antes de SimCity.

## Un cuidado

Un sistema que se demuestra solo puede engañar. Lo difícil de GWD es cómo se hablan los sistemas entre sí, y un demo de transporte solo prueba que transporte funciona solo. Por eso harían falta dos clases de demo:

- **Solo**: el sistema corriendo sin nada más.
- **En pareja**: el sistema con otro. Transporte con gente que necesita llegar a su trabajo.

El demo en pareja es donde se prueba la pregunta central: [[como-se-hablan-dos-sistemas-sin-conocerse|¿cómo se hablan dos sistemas sin conocerse?]]

## Minijuegos

Al leer [[simcity|SimCity]], Kendry se quedó con esto:

> "Me gustó bastante la idea de que al final los sistemas terminen generando algo que podrían prácticamente ser minijuegos dentro de esos mundos en particular. Es algo que podríamos explorar por arriba. Y me imagino que lo iríamos decidiendo mientras los diferentes sistemas y agentes se vayan creando."

**Opinión de Claude:** hay que cuidar que no choque con [[d-0003-quien-mira-nunca-interviene|D-0003]], porque un juego se toca. Una forma de que convivan: un demo es un taller, y ahí tocar sirve para entender el sistema; un mundo es la pieza, y ahí nunca se interviene. Kendry estuvo de acuerdo: [[d-0009-un-demo-es-un-taller|D-0009 — Un demo es un taller: ahí se puede tocar]].

## Lo que falta saber

- Por qué se dejaron los intentos anteriores de transporte de Kendry. El código existe y se leyó: [[metro-y-ocity|Metro y Ocity]]. Falta el relato de Kendry.
- Cuál sería el primer demo.
- Qué forma tiene un demo: qué se ve, dónde vive, cómo se guarda su historia.

## Estado

Kendry aprobó la idea con sus dos clases de demo: [[d-0005-cada-sistema-se-demuestra-solo-y-acompanado|D-0005 — Cada sistema se demuestra solo y acompañado]]. Sigue sin decidirse cuál va primero y qué forma tienen.
