---
tipo: propuesta
fecha: 2026-12-11
de: arquitecto
estado: por aprobar
pedido: m-0027
---

# Propuesta — La memoria de un mundo

Contesta el encargo [[m-0027-la-memoria-de-un-mundo-vivo|m-0027]] de `master`. El Demo 3 es el primero que la necesita ([[demo-03-comer|Demo 3 — Comer]]).

## Lo que hay hoy

Hoy un mundo de GWD es **una cuenta que sale del instante**. `motor/mundo` arma la pizarra de cualquier momento desde cero: el clima sale de la fecha ([[d-0020-el-clima-se-sortea-en-dos-pisos|D-0020]]). Lo que tiene un poco de memoria la saca de un repaso corto:

- `mojarse` repasa las horas anteriores;
- `notar` repasa el día desde un **ancla**, la hora de reinicio de la noche, cuando todos los lagartos están en su resguardo y su calor es el del sitio (`motor/notar/notar.go`, `Escribir`).

Por eso hoy nada se guarda: apagar, reiniciar o saltar a una fecha dan lo mismo que haber llegado ahí.

El Demo 3 rompe eso. Cuánta planta queda hoy depende de todo lo que se comió y llovió desde que el mundo empezó. No hay una hora en que todo vuelva a un punto conocido, como la noche de los lagartos. Y cuando lleguen nacer y morir, menos todavía.

## Las seis respuestas

### 1. Qué se guarda y qué se recalcula

**La raya: se recalcula todo lo que se pueda sacar del instante; se guarda solo lo que no.** El tiempo, el clima, el sol y lo que tiene un repaso corto con ancla (mojarse, notar de hoy) siguen como están. Se guardan las reservas: la de cada planta, la `energía` de cada ente, y lo que el sistema necesite para seguir desde ahí.

**Cada sistema dice qué de lo suyo es memoria.** Un sistema con memoria trae dos cosas más: dar su memoria y recibirla. Un sistema sin memoria no trae nada. El mundo no sabe qué hay adentro: junta lo de cada sistema bajo su nombre.

La memoria se guarda **por nombre, no por posición**: la reserva de la planta tal, la energía del ente cual. Eso hace posibles las respuestas 3 y 4.

### 2. Cuando el servidor se reinicia o se publica una versión nueva

`gwd` guarda la memoria cada tanto: cada 10 minutos del mundo, y al apagarse bien. Cuando arranca, la lee y **se pone al día**: corre desde el instante guardado hasta ahora, paso a paso, con el clima que hubo. Esa es la pregunta para Kendry, abajo.

Una regla tomada de Inisherin, que la aprendió con su snapshot: **si la memoria está dañada o no se puede leer, `gwd` no arranca ese mundo y no toca el archivo**. Nunca empieza de cero en silencio, porque el siguiente guardado borraría un mundo que quizá solo necesitaba un arreglo. El archivo se escribe aparte y se cambia de nombre al final, así que un corte a mitad no lo daña.

En `mimir` la memoria vive junto al servicio, en `/var/lib/gwd/`, y entra sola en el respaldo diario, como el snapshot de Inisherin. En la Mac, en una carpeta que git ignora. Nunca en el repositorio.

### 3. Cuando cambia un número de la configuración

**El mundo sigue con su memoria.** La configuración son las reglas; la memoria es lo que pasó. Si sube lo que crece una planta con la lluvia, las plantas siguen desde donde iban y de ahí en adelante crecen más. Así se itera en local sin perder lo que el mundo llevaba.

Renacer es una orden aparte y explícita: el mundo vuelve a nacer con lo que dice su configuración, en el instante en que se le pide.

### 4. Cuando cambia la forma de lo guardado

Como se guarda por nombre, al leer la memoria:

- lo que el mundo conoce, lo toma;
- lo nuevo (una planta, un ente o un dato que no estaba) nace como dice su configuración;
- lo que ya no existe se deja, y `gwd` lo anota en su registro.

Para cambios así no hacen falta migraciones. Si un cambio no tiene sentido con la memoria vieja, por ejemplo si cambia lo que significa un dato, el mundo renace, y eso se decide al publicar. Inisherin pide una versión exacta y no arranca si no coincide. Allá eso obligó a renacer el pueblo en cada cambio de formato. Aquí, que se itera mucho, sería caro; por nombre es más blando.

### 5. En local, con recarga al guardar

**La memoria se conserva entre recargas**, por la misma razón que en el punto 3. Con `-local` hay una orden para renacer.

Saltar con `ir_a` cambia de sentido en un mundo con memoria:

- **hacia adelante**, se pone al día hasta ese instante, igual que al arrancar;
- **hacia atrás**, no hay de dónde sacar lo que pasó, porque no se guarda la historia. Saltar atrás es renacer en ese instante.

En los demos 1 y 2, `ir_a` sigue como hoy.

La memoria de la Mac y la de `mimir` son archivos distintos y no se mezclan.

### 6. Los demos 1 y 2

**No cambian.** No tienen ningún sistema con memoria, así que `gwd` no guarda nada de ellos ni hace nada nuevo al arrancarlos. Lo nuevo vive en `motor/mundo` y en `gwd`, y solo se activa si un mundo trae un sistema con memoria. Un mundo sin memoria no paga por la de otro.

Lo que ya existe se queda como está: el repaso con ancla de `notar` y de `mojarse` sigue siendo cuenta, no memoria.

## Una regla que se puede comprobar

**Apagar y ponerse al día da lo mismo que no haber apagado**, bit por bit. Los sorteos ya salen de la semilla, el ente y el instante, no del orden en que se corre, así que esto se puede cumplir y probar con una huella:

1. un mundo corre 30 días seguidos;
2. otro, el mismo, se apaga y se pone al día varias veces en el camino;
3. los dos tienen que terminar iguales.

Esa prueba es la que dice que la memoria está completa. Si algo del sistema no se guardó, las huellas no dan iguales.

## Lo que no sé todavía

Cuánto tarda ponerse al día. Depende de cuánto cueste cada paso del Demo 3, y eso no existe todavía. El Demo 2 ya mostró que sacar días puede costar. Se mide cuando el Demo 3 corra. Si tarda, el mundo se puede servir mientras se pone al día, con un aviso; no hace falta decidirlo ahora.

## La pregunta para Kendry

Esta es la única que cuesta deshacer, porque cambia qué es un mundo vivo:

**Cuando el servidor está apagado un rato, ¿ese rato el mundo lo vive (se pone al día al volver) o se lo salta (sigue donde estaba, como si el tiempo no hubiera pasado)?**

**Recomiendo que lo viva.** El clima de esas horas ya pasó: sale de la fecha y no se puede borrar. Si el mundo se las salta, habría llovido sin que las plantas crecieran, y los entes estarían en otra hora del día con la energía de antes. Ponerse al día es lo único que deja al mundo de acuerdo con su propio cielo. Además, sin esto no se cumple la regla de arriba.

Lo demás de esta propuesta lo decido yo y lo anoto en una decisión `a-NNNN` cuando Kendry conteste.
