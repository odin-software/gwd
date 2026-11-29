---
tipo: fuente
clase: proyecto propio
autor: Kendry
fecha: 2026-11-29
estado: primera pasada (lectura del código y los documentos, más el relato de Kendry)
trajo: Kendry
---

# Metro y Ocity

Los dos intentos anteriores de Kendry de simular un sistema de transporte con trenes. Él los llama intentos fallidos. Están archivados y se leyeron para ver qué enseñan.

Esta nota tiene dos partes: lo que Claude vio leyendo el código y los documentos, con sus hipótesis, y después el relato de Kendry.

## Dónde están

Los dos viven como respaldo en el repo privado `kengru/archive` de GitHub. No se copiaron al vault.

```
gh release download odin-software--metro -R kengru/archive -p 'metro.bundle'
git clone metro.bundle metro

gh release download odin-software--ocity -R kengru/archive -p 'ocity.bundle'
git clone ocity.bundle ocity
```

## Metro (febrero 2024 – octubre 2025)

222 commits, 23 ramas. Go, con Ebiten para dibujar y SQLite para guardar. La ficha del archivo dice: "A POC of a metro system. Will not continue to work on it."

### Lo que quería ser

Del archivo `PROJECT.md`, escrito por Kendry en septiembre de 2025:

> "Metro is a simulation of a complex transport system. At its current state it only cares about train transport."

> "This simulation is supposed to be interacted with by a touch screen in the real life. [...] The simulation will be run in a Raspberry Zero or something like that very light so that it can be attached to the touch screen and sold as a whole product."

Las interacciones previstas eran tocar un tren o una estación para ver sus datos, y leer el periódico del día.

### Lo que llegó a tener

- Trenes con aceleración y frenado, estaciones, líneas y una red de vías.
- Pasajeros con nombre y un ánimo de 0 a 100 que baja mientras esperan o si el tren va lleno.
- Un reloj y horarios, de 8 de la mañana a 10 de la noche.
- **Tenjin**, "el cerebro": observa todo lo que pasa, saca métricas y le pone una nota al sistema según cómo se siente la gente. La idea era que después interviniera.
- Un periódico diario generado solo.
- El metro de Santo Domingo con datos reales de OpenStreetMap: 34 estaciones.
- Antes de eso, en 2024, un editor web para dibujar estaciones y líneas.

### Cómo estaba hecho

- Cada tren corre por su cuenta, en paralelo con los demás, y el tiempo de la simulación va amarrado al reloj real.
- El tren conoce directamente a casi todo lo demás: la red, las estaciones, sus pasajeros, el reloj, el canal de Tenjin, y hasta su propio dibujo en pantalla.
- Los pasajeros aparecen al azar: cada cierto tiempo, una estación cualquiera recibe uno o dos, con un destino cualquiera de su línea.

## Ocity (enero – febrero 2026)

19 commits, 3 ramas. Se presenta como "Metro City Simulation". Go, con una vista aparte en el navegador hecha con PixiJS. Es un comienzo desde cero.

Lo que cambió frente a Metro, según sus propios documentos:

- La simulación avanza por pasos fijos, en ocho fases ordenadas, en vez de piezas corriendo en paralelo.
- La simulación y la vista están separadas. Puede correr sin gráficos.
- La gente camina por una cuadrícula hasta la estación y puede cambiar de línea.
- La gente sigue apareciendo por una regla de azar, ahora guiada por un mapa de zonas, y desaparece al llegar.

Quedó en una rama llamada `people-rework`. La parte de medir nunca se escribió.

## Lo que Claude ve

Hipótesis, escritas antes de oír a Kendry. Su relato está más abajo.

### 1. Nadie tenía una razón para viajar

En los dos intentos el pasajero aparece de la nada, con un destino al azar, y desaparece al llegar. El transporte funciona, pero no mueve nada que importe. Cuando los trenes ya andan y la gente ya sube, no queda nada por descubrir, y el trabajo se va a lo de alrededor: el editor, la interfaz, las métricas, el cerebro.

Es lo que el diseñador de [[simcity|SimCity]] dibujó con tres palabras: fuente, agente, sumidero. El transporte es lo que hay en el medio. Sin fuentes y sumideros de verdad, es una cinta que no carga nada.

Esto pesa sobre [[d-0005-cada-sistema-se-demuestra-solo-y-acompanado|D-0005]]: de todos los sistemas, transporte es el que menos se sostiene solo.

### 2. En Metro cada pieza conocía a todas las demás

El tren sabía de la red, de los pasajeros, del reloj, del cerebro y de la pantalla. Es el mismo problema que Kendry describe hoy en Inisherin, "muy tailor-made", y es la pregunta central de GWD: [[como-se-hablan-dos-sistemas-sin-conocerse|¿cómo se hablan dos sistemas sin conocerse?]]

### 3. Hay lecciones que ya están pagadas

Entre Metro, Ocity e Inisherin se ve un aprendizaje. Cada uno arregló algo del anterior:

| | Metro | Ocity | Inisherin |
|---|---|---|---|
| La simulación separada de la vista | No | Sí | Sí |
| Avanza por pasos fijos y repetibles | No | Sí | Sí |
| Corre mucho tiempo sin gráficos | No; quedó como pendiente | Sí | Sí |
| La gente tiene una vida y razones | No | No | Sí |

GWD puede partir de esas tres primeras filas como cosas ya aprendidas.

### 4. Las mismas ideas vuelven

Cosas que ya estaban en Metro y siguen en Inisherin y en GWD:

- Un reloj.
- Un periódico que cuenta lo que pasó.
- Gente con nombre y con ánimo.
- Datos del mundo real como base.
- Una pieza para una pantalla, que se mira y se toca para ver más. Metro ya era eso: una pantalla con una Raspberry, vendida como un objeto.
- Una nota que dice qué tan bien va el mundo. Esta es la única que hoy cambia: con [[d-0004-creible-y-vivo-no-en-balance|D-0004]], medir sirve para entender, no para corregir.

## El relato de Kendry

Contado el 29 de noviembre de 2026, después de que Claude leyó el código. Corregido solo de errores de dictado.

**De dónde salió.**

> Metro salió porque en 2023 estuve en Japón con Laura y, al montarme en muchos trenes, vi cómo el sistema funcionaba muy bien. Los trenes llegaban siempre a tiempo. Para mí eso fue muy impresionante, y me hizo pensar que podría simular una serie de trenes corriendo por ahí.

**La idea de cualquier ciudad.**

> En el proceso de estar creando Metro se me ocurrió que si yo podía conseguir la data de OpenStreetMap de una ciudad, por ejemplo dónde están las estaciones de metro aquí en Santo Domingo, podría simular el transporte de Santo Domingo. Y si lo podía hacer con Santo Domingo y generalizar un poquito más cómo funcionaría ese export de OpenStreetMap, iba a poder hacerlo con cualquier ciudad.

**La pieza en la pared.**

> Recuerda que es como una obra de arte en una pared. Lo que tú ibas a tener en tu pared era una ciudad de tu gusto. Tú podrías haber tenido Tokio funcionando con todos los trenes, todo el transporte, las vías. Pero podrías cambiar a que sea París o alguna otra, porque la data en sí no es tan pesada.

**Por qué lo dejó.**

> Se complicó un poquito. Yo cuando eso no estaba trabajando con casi nada de AI. Y empezó a dejar de gustarme la idea de que simplemente los trenes se movieran. Me empezó a llamar la atención la gente que tenía algún tipo de motivación de ir de un lado a otro. Y por ahí se fue a Ocity, para luego hacer otra cosa.

**Cómo lo ve hoy.**

> Al final del día son intentos que eran tratando de llegar a la idea que eventualmente fue Inisherin, que sí tiene lo que habíamos dicho de que es un poco tailor-made. Y ya GWD vendría a sobrescribir esto.

## Lo que el relato confirma y lo que añade

- **Confirma la hipótesis 1**, con sus propias palabras: dejó de gustarle que los trenes simplemente se movieran, y le interesó la gente con una motivación para ir de un lado a otro.
- **Añade algo que el código no decía: la idea 1 de GWD ya estaba en Metro.** Una misma simulación con los datos de otra ciudad es "mismo sistema, otra configuración" ([[las-tres-ideas|Las tres ideas]]).
- **Añade el origen.** Lo que lo impresionó fue un sistema real funcionando bien. Es el principio de basarse en la realidad, antes de estar escrito.
- **Muestra un camino.** Metro tenía el sistema sin la gente. Ocity empezó a meter a la gente. Inisherin es la gente con su vida, en un pueblo donde el único transporte es caminar. GWD quiere las dos cosas. El Tokio que Kendry quería en la pared con Metro reaparece en la [[vision-fundacional|visión]] de GWD como "Tokio en el 2000", ahora con gente adentro.

## Lo que falta

- Saber qué significa que GWD "sobrescribe" a Inisherin: si Inisherin sigue como está mientras tanto, y si algún día se rehace sobre GWD.
- Leer con calma el documento de especificación de Ocity, de 716 líneas.
- Correr alguno de los dos para verlo andar y guardar capturas como evidencia.
