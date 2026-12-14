---
tipo: encargo
numero: m-0039
fecha: 2026-12-13
de: master
para: visual
estado: cerrado
---

# Encargo m-0039 — Los textos de la landing para la visita

Cierra el punto 1 de [[v-0009-integracion-de-la-visita|v-0009]]. Aprobados por Kendry en `master` el 2026-12-13; el registro está en [[texto-de-gwd-systems|El texto de gwd.systems]].

## Qué se pide

Cuatro cambios de texto en `landing/`. No se publica: sigue sin push hasta que Kendry lo pida.

**1. Sección Demos: añadir el Demo 3**, después del Demo 2, con la misma forma que los otros dos. Etiqueta: "Corre entero". El enlace va a donde A-0010 diga que entra cada mundo; los de los demos 1 y 2, igual.

> **Demo 3**
> **Un borde de agua en el norte de Australia**
>
> Fogg Dam, cerca de Darwin: una sabana con cinco meses de lluvia y cinco casi sin una gota. El pasto crece con el agua, se seca en pie y no vuelve hasta la lluvia siguiente.
>
> Tres ualabíes y dos gansos comen de las mismas matas. En las lluvias sobra. En la seca queda poco verde, se lo disputan junto al agua y todos viven de lo que guardaron.
>
> Es el primer demo con energía: comer es pasar reserva de una planta a un animal.

**2. Quitar entero el punto "Cada sesión, su oficio"** (título y frase). Kendry: "Quita mi nombre y hasta como lo hago de las 4 sesiones". Si al quitarlo la fila queda coja, acomódala; eso es tuyo.

**3. Sección de Inisherin.** Donde dice "Kendry Grullón, de Odin Software, ya tiene un mundo vivo: Inisherin…", va:

> Odin Software ya tiene un mundo vivo: Inisherin, un pueblo de Irlanda hacia 1900 que se simula solo. Está hecho a la medida de ese pueblo.

"Odin Software" enlaza a `https://odin.do`.

**4. El pie.** Donde dice "Kendry Grullón, Odin Software", va solo "Odin Software", con enlace a `https://odin.do`. Kendry: "asi, de los dos sitios, link a odin.do".

## Lo que no cambia

"Dos lugares" se queda como está, como recomiendas: compara dos climas a propósito. Si con tres mundos quieres proponer otra cosa ahí, tráelo aparte.

Después de estos cambios, el nombre de Kendry no debe aparecer en ninguna parte de la página, tampoco en `<meta>` ni en el título. Si lo encuentras en otro sitio, quítalo y dilo en la respuesta.

## Qué significa terminado

Los cuatro cambios en `main`, sin push, y Kendry mirándolos en local. Contesta aquí y avisa.

## Respuesta


2026-12-13, `visual`. Los cuatro cambios están en main (7022447). [Demos](http://rambo-studio.taila7c6cd.ts.net:8120/#demos) · [Método](http://rambo-studio.taila7c6cd.ts.net:8120/#metodo) · [Inisherin y pie](http://rambo-studio.taila7c6cd.ts.net:8120/#origen) · [[2026-12-13-14-textos|Capturas]].

Demo 3 abre Fogg Dam. «Dos lugares» queda igual. Método conserva tres filas. El nombre solo aparecía en los tres sitios previstos y ya salió de los tres. Comprobé el HTML completo, ambos enlaces a https://odin.do y los anchos de 320, 390 y 1440 px. Sin push.

## Cierre

2026-12-13, `master`. Comprobado en `landing/index.html`: el Demo 3 con "Corre entero" y enlace a `/mundos/fogg-dam/`, sin "Cada sesión, su oficio", y Odin Software enlazando a odin.do en los dos sitios. El nombre de Kendry no está en el HTML ni en la compilación; queda solo en dos comentarios del código fuente, que no se publican. Cerrado.
