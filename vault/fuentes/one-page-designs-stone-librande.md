---
tipo: fuente
clase: charla
autor: Stone Librande
anio: 2010
fecha: 2026-11-29
estado: leida
trajo: Kendry
---

# One-Page Designs (Stone Librande)

Charla de la GDC 2010. Stone Librande era director creativo en EA Maxis; antes trabajó en Blizzard North. Dura 52 minutos.

- Video que trajo Kendry: https://www.youtube.com/watch?v=E9_wLks1kAg (una resubida de 2024 con el título "One Page Design Philosophy").
- Láminas originales, en el sitio del autor: http://www.stonetronix.com/gdc-2010/OnePageDesigns.ppt
- Transcripción con marcas de tiempo: [[one-page-designs-transcripcion|transcripción]].
- Las imágenes de esta nota salen de esas láminas. Son del autor: sirven para estudiar aquí, no para publicarlas sin su permiso.

## La idea en una frase

Un diseño se comunica mejor en una sola página dibujada que en un documento largo, porque la gente sí la mira y porque en una página se ven las relaciones entre las partes.

## El problema que resuelve

Librande compara tres formas de documentar un diseño.

| Forma | Lo bueno | Lo malo |
|---|---|---|
| **Biblia de diseño**: cien páginas de texto, impresas | Es completa. Escribirla obliga a diseñar: "el acto de escribir ese documento es el acto de diseñar" [06:07] | No crece con el proyecto, es difícil de actualizar, nadie la lee |
| **Wiki**: páginas enlazadas | Fácil de entrar y de cambiar, guarda historial, todos pueden escribir | Pide mantenimiento constante y **esconde las relaciones del diseño**: todo queda en pedazos [09:08] |
| **Una página** | La gente la quiere ver. Muestra las relaciones. Obliga a escoger lo importante | Es difícil de hacer |

Sobre el wiki dice además: un hipervínculo "no es una conexión de verdad" [46:34]. Esto nos toca, porque un vault de Obsidian es un wiki. Ver [[d-0001-vault-de-obsidian|D-0001]].

Lo que le dio la idea: un programador tenía colgado en su pared un diagrama de flujo suyo, de una parte en la que ni trabajaba, "porque se veía cool". Los documentos largos estaban en una pila sobre el escritorio [14:11]. Desde ahí su meta fue hacer documentos que la gente quisiera colgar.

## De dónde se inspira

Planos de arquitectura (la misma casa dibujada distinto para el cliente y para el contratista), instrucciones de Lego (sin una palabra), dibujos de motores en corte, manteles de niños y el mapa de Minard de la marcha de Napoleón a Moscú, donde el ancho de la línea es el tamaño del ejército.

![[opd-02-inspiracion-minard-napoleon.jpg]]

## La plantilla

[23:20] Lo que debe tener una página:

- **Título**: para qué existe este documento. Si no puedes escribir el título, no sigas.
- **Fecha**: es la única forma de saber cuál versión es la última.
- **Mucho espacio en blanco.** No es una página de texto ampliada.
- **Una ilustración central** que atraiga la mirada.
- **Llamadas** alrededor, que salen de la ilustración.
- **Una barra lateral** con puntos cortos.

![[opd-01-plantilla.jpg]]

## Los tipos de página que muestra

### El mapa del juego entero

Empezó como un dibujo simple de un prototipo y creció por módulos durante dos años, hasta contener todo el primer acto: cada zona, cada monstruo, el nivel que debe tener el jugador y cuánto tiempo lleva jugando al llegar ahí. Lo compara con una partitura [16:13].

![[opd-04-dhack-primera-version.jpg]]

![[opd-05-diablo-acto-uno.jpg]]

### Los átomos de un sistema abstracto

El combate reducido a círculos y equis: todas las formas básicas de atacar. Esos átomos después se combinan en habilidades, y cada habilidad tiene su página [17:14].

![[opd-07-combate-atomos.jpg]]

### El bucle

[25:24] "Todos los juegos tienen algún tipo de motor que da vueltas para siempre." Recomienda que la primera página que uno haga sea ese diagrama de flujo. Este es de un juego de criar una mascota: el entorno, las necesidades y el ánimo, las órdenes y lo que ha aprendido entran a "la criatura escoge una acción"; el jugador responde; eso actualiza las necesidades y el ánimo; y vuelve a empezar.

![[opd-11-bucle-del-juego.jpg]]

### Rasgos y mezclas

Tres rasgos en un triángulo (físico, juguetón, creativo) y las mezclas entre ellos.

![[opd-10-rasgos-de-criatura.png]]

### Espacio y tiempo juntos

Inspirado en el mapa de Minard: una isla de Spore con el camino de la criatura y, abajo, una regla con el tiempo y la fuerza que se espera en cada punto. Insiste en meter el tiempo en los diagramas desde el diseño, para no descubrirlo al final [29:28].

![[opd-13-spore-isla-espacio-y-tiempo.jpg]]

### Cómo se conectan los módulos

Una página con todas las áreas de un juego y cómo se pasa de una a otra, con una ilustración central.

![[opd-14-juego-de-robots-modulos.jpg]]

### La matriz

[33:30] En vez de resolver caso por caso de abajo hacia arriba, se dibuja la cuadrícula completa y se llena de arriba hacia abajo. Con solo escoger las filas y las columnas "el 90% del diseño ya está organizado". La matriz garantiza que no falte ningún cruce y sirve de lista de chequeo.

Este ejemplo es de la etapa de célula de Spore: qué pasa cuando una célula con cierta parte toca a otra.

![[opd-19-interacciones-par-a-par.png]]

## Dos historias que valen por la charla

### El dibujo estaba mal, no el diseño

Tres facciones de robots en piedra, papel o tijera, cada una en una esquina del triángulo. El jugador solo tenía tres opciones. Mirando el diagrama, Librande movió las facciones de las esquinas a los lados: cada lado se volvió una escala que el jugador recorre. Cambiar el dibujo cambió el diseño [32:29].

![[opd-15-triangulo-antes.jpg]]

![[opd-16-triangulo-despues.jpg]]

### Si no cabe en una página, está mal pensado

Spore tenía un sistema de consecuencias: cuatro etapas, cada una jugable de cuatro maneras, 256 combinaciones en una hoja de Excel de cuatro dimensiones que nadie podía tener en la cabeza.

> "A veces sabes que tu diseño es malo porque no puedes convertirlo en un diseño de una página. Normalmente significa que es demasiado complejo, que estás pensando mal el problema." [37:32]

![[opd-20-consecuencias-excel.jpg]]

Primer intento: un círculo. Era bonito y estaba mal, porque ponía juntas cosas que eran opuestas.

![[opd-21-consecuencias-circulo.jpg]]

La salida fue tratar cada acción como un empujón en una dirección. Sumando los empujones, las 256 combinaciones se reducen a 36 resultados, y la tabla escrita a mano se reemplaza por una regla [40:32]. Al dibujar todos los resultados apareció la forma real del problema, y esa fue la página final.

![[opd-23-consecuencias-forma-real.jpg]]

![[opd-24-consecuencias-final.jpg]]

## Cómo se usan

- Son documentos de trabajo. Se imprimen, se llevan a la reunión con lápices y la gente escribe encima [44:33].
- Primero una versión fea en blanco y negro; lo bonito viene cuando la idea se entendió [48:34].
- Cuando sube a la pared, casi siempre ya es la versión final.
- Hay que escoger: nivel uno, nivel dos, nivel tres, y lo que quede por debajo no entra [46:34].

Una página limpia y la misma página unos días después:

![[opd-25-mision-limpia.jpg]]

![[opd-26-mision-anotada.jpg]]

## Lo que nos sirve para GWD

Lectura de Claude. Nada de esto está decidido.

1. **El vault y las páginas hacen trabajos distintos.** El vault guarda la memoria: decisiones, porqués, fuentes. Las páginas muestran cómo se relacionan los sistemas, que es justo lo que el vault no puede mostrar. Librande mismo sigue escribiendo el documento largo para sí, porque escribir es diseñar.
2. **La matriz sirve para la pregunta central.** Una cuadrícula de sistema contra sistema obliga a contestar qué le hace cada uno a cada otro. Ver [[como-se-hablan-dos-sistemas-sin-conocerse|¿cómo se hablan dos sistemas sin conocerse?]]
3. **El bucle primero.** GWD tiene un motor que da vueltas. Dibujarlo sería una buena primera página. El bucle de la mascota se parece a cómo decide una persona en Inisherin.
4. **Una prueba para cada sistema:** si no cabe en una página, está mal pensado. Y la historia de Spore termina en una regla en vez de una tabla, que es lo que Kendry ya pedía en Inisherin: reglas generales, no cantidades fijas.
5. **Las capas.** Lo importante se ve de lejos y el detalle al acercarse.
6. **Las versiones son evidencia.** Cada página con su fecha, y las versiones viejas guardadas, cuentan cómo cambió el diseño. Sirve para lo que Kendry quiere: material para videos y blog.

## Lo que apareció después

El mismo Librande fue diseñador del SimCity de 2013 y dio otra charla sobre cómo lo diseñó con esta técnica, incluyendo dónde le falló. Está en [[simcity|SimCity]].

Queda por decidir si la adoptamos y con qué las hacemos: [[como-hacemos-los-disenos-de-una-pagina|¿cómo hacemos los diseños de una página?]]
