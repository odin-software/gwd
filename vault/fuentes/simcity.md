---
tipo: fuente
clase: juego
autor: Maxis (Will Wright, 1989; equipo de 2013)
fecha: 2026-11-29
estado: primera pasada
trajo: Kendry
---
# SimCity

Kendry lo trajo como referencia: tiene "sistemas que son muy parecidos a lo que queremos que GWD tenga en general."

Hay dos SimCity que importan aquí y funcionan de forma opuesta: el original de 1989 y el de 2013. El de 2013 se construyó sobre un motor llamado GlassBox, pensado para servir a varios juegos. De todo lo estudiado hasta ahora, GlassBox es lo que más se parece a GWD como motor.

Esta nota es una primera pasada: cubre lo que sus autores han mostrado sobre cómo están hechos.

## Fuentes

1. **Chaim Gingold, "SimCity reverse diagrams"** (2016). Una página con seis diagramas que explican la simulación del SimCity original y citan las funciones de su código. Copia en `recursos/originales/simcity-diagramas-inversos-gingold-2016.pdf`. Original: https://smalltalkzoo.computerhistory.org/users/Dan/uploads/SimCityReverseDiagrams.pdf
2. **Andrew Willmott, "Inside GlassBox"**, GDC 2012. Las láminas del ingeniero que diseñó el motor. Copia en `recursos/originales/simcity-glassbox-willmott-2012.pdf`. Página: https://www.andrewwillmott.com/talks/inside-glassbox
3. **Stone Librande, "Simulating a City: One Page at a Time"**, GDC 2013. Diseñador del SimCity de 2013, el mismo de [[one-page-designs-stone-librande|One-Page Designs (Stone Librande)]]. Copia en `recursos/originales/simcity-una-pagina-a-la-vez-librande-2013.pdf`. Original: http://www.stonetronix.com/gdc-2013/

Las imágenes son de Electronic Arts y de sus autores. Se guardan para estudiar; no son para publicar.

## El SimCity de 1989: capas de números

Sale de la fuente 1.

La ciudad es una pila de mapas, uno encima del otro: el terreno, la contaminación, el valor del suelo, el crimen, el alcance de la policía, el tráfico, la densidad de población. Cada mapa es una cuadrícula de números.

Los sistemas no se llaman entre sí. Cada uno lee unos mapas y escribe en otros. El crimen, por ejemplo, se calcula a partir de tres mapas: densidad de población, alcance de la policía y valor del suelo.

El motor da vueltas en 16 pasos. En cada cuadro del juego corre un solo paso: recorrer un octavo del mapa, calcular la energía, calcular la contaminación y el valor del suelo, calcular el crimen, cobrar impuestos. Cuatro vueltas son un mes.

![[simcity-1989-diagramas-inversos.png]]

Librande lo resume en la fuente 3:

> "Las versiones anteriores de SimCity eran hojas de cálculo con gráficos, donde el estado de cada celda se determinaba de forma estadística mirando la influencia de las celdas cercanas."

Y aclara algo que mucha gente cree al revés: los carritos que se ven no son parte de la simulación. "Los carros son solo un efecto gráfico." La calle dibuja el estado de los edificios de al lado.

![[simcity-2013-03-simcity-anteriores.png]]

## GlassBox: el motor de 2013

Sale de la fuente 2.

### Para qué lo hicieron

Lo describen como "un nuevo motor de simulación guiado por datos para los juegos de Maxis", hecho para "construir ecosistemas de juegos de simulación". No era solo para SimCity.

El problema que querían resolver: sus juegos anteriores eran estadísticos, y eso "hace difícil que el jugador entienda qué está pasando" y deja huecos entre lo que se ve y lo que pasa. Su lema nuevo: "lo que ves es lo que simulas".

### Las piezas

![[glassbox-01-piezas.png]]

- **Recursos.** "La moneda básica del juego": petróleo, agua, dinero, electricidad, mano de obra, contaminación, felicidad. Viven en recipientes con una capacidad fija.
- **Unidades.** Las cosas: una casa, una fábrica. Una unidad es un grupo de recipientes y un lugar en el espacio.
- **Mapas.** Recursos regados por el ambiente: carbón, bosque, contaminación del aire, valor del suelo. Cada celda es un recipiente.
- **Globales.** Recipientes que son de todo el juego.
- **Reglas.** "Tenemos los sustantivos; las reglas ponen los verbos." Una regla mueve recursos de un lugar a otro o convierte unos en otros.
- **La caja.** Todo lo anterior junto es un juego.

![[glassbox-02-unidad-con-recipientes.png]]

### Cómo se ve una regla

Una fábrica de mostaza: cada 10 pasos toma dinero, mostaza y una botella vacía, produce una botella llena y suelta contaminación en el mapa. Si no puede, dispara otra regla.

![[glassbox-04-regla-de-la-fabrica.png]]

Lectura de Claude: la regla de la fábrica no nombra a ningún otro sistema. Solo echa 5 de contaminación en el mapa. Lo que la contaminación le haga a la ciudad lo decide otra regla que lea ese mapa.

Las ideas clave, según ellos: "las unidades contienen su propia lógica", "puedes meter unidades nuevas con comportamientos nuevos", y todo está "definido enteramente por guiones de reglas y listas de propiedades".

### Los agentes

Un agente lleva recursos de una unidad a otra. Las láminas son claras en lo que el agente no hace: "no corren reglas", porque hay decenas de miles. Una unidad lo crea, le da un tipo de destino (casa, trabajo, incendio) y el agente va hacia el lugar más cercano que anuncie ese destino.

![[glassbox-07-regla-de-agente.png]]

### Cajas dentro de cajas

> "Las cajas se comunican mandándose paquetes. Se pueden alojar cajas dentro de otras cajas. Las regiones de SimCity son solo otra caja."

![[glassbox-09-cajas-dentro-de-cajas.png]]

## Cómo se diseñó el SimCity de 2013

Sale de la fuente 3.

### El vocabulario primero

La primera página que colgó tenía un solo propósito: enseñarle al equipo tres palabras (fuente, agente, sumidero) y la relación entre ellas, "porque todo nuestro juego se basa en este concepto."

![[simcity-2013-04-fuente-agente-sumidero.jpg]]

Con ese vocabulario fijo pudo dibujar cosas cada vez más complejas:

![[simcity-2013-05-flujo-de-agentes.png]]

### Mapas contra caminos

La diferencia entre los dos SimCity en un dibujo. En el viejo, una casa está protegida porque queda cerca de la policía. En el nuevo, el crimen ocurre porque la patrulla no encuentra un camino para llegar.

![[simcity-2013-06-mapas-contra-caminos.png]]

### Cuando la persona decidía demasiado

El primer diseño de cómo vive un habitante: se levanta, paga la renta, ve si está enfermo, mira su cartera y decide si compra, va al parque o trabaja.

![[simcity-2013-07-flujo-de-un-sim.png]]

Librande cuenta que esto "resultó demasiado complejo para la simulación y causó muchos comportamientos confusos": un día la ciudad tenía demasiados compradores y pocos trabajadores, y al siguiente lo contrario. La solución fue quitarle la decisión al habitante: compradores y trabajadores pasaron a ser agentes distintos, cada uno con un solo propósito.

![[simcity-2013-08-flujo-de-un-sim-simplificado.png]]

### El plan maestro

Toda la simulación en una página. Él la compara con una máquina de pachinko: miles de agentes caen por arriba, rebotan en el medio y salen por abajo si no están contentos.

![[simcity-2013-09-plan-maestro.png]]

### Diseño de arriba hacia abajo

> "Siempre presentamos SimCity como una simulación 'de abajo hacia arriba'. Sin embargo, todo el proceso de diseño fue fuertemente 'de arriba hacia abajo'. Empezamos con este documento general y durante el proyecto fuimos bajando al detalle de cada sección."

![[simcity-2013-01-vista-general.png]]

### Dónde no le funcionaron las páginas

- Quiso hacer todo el diseño en páginas y no pudo. La lista de edificios terminó en un Excel de 650 filas: "debí hacerlo así desde el principio."
- "No quiero que se vayan pensando que las páginas pueden reemplazar la escritura. Yo seguía usando el wiki a diario."
- Su orden de trabajo: primero escribe en el wiki; cuando entiende la idea, la convierte en una página. "El dibujo informa al texto tanto como el texto al dibujo."

## En qué se parece a GWD y en qué no

Lectura de Claude.

| | SimCity 1989 | GlassBox (2013) | GWD, según la visión |
|---|---|---|---|
| Motor para varios juegos | No | Sí, fue su propósito | Sí |
| Definido en datos | No: los diagramas muestran reglas escritas en el código | Sí: reglas y listas de propiedades | Sí |
| Mundos dentro de mundos | No | Sí: cajas dentro de cajas | [[las-tres-ideas\|Idea 3]] |
| Cómo se hablan los sistemas | Por mapas compartidos | Por recursos en recipientes | [[como-se-hablan-dos-sistemas-sin-conocerse\|Pregunta abierta]] |
| La gente | No existe; es un número en una celda | Una cantidad dentro de una casa y paquetes que viajan | Individuos con nombre, memoria y vínculos |

La diferencia grande está en la última fila. En GlassBox una casa tiene "Personas 4/10": la gente es una cantidad, como el petróleo. Y cuando intentaron que cada habitante decidiera por su cuenta, tuvieron que quitarlo. Inisherin es lo contrario: todo sale de personas que deciden.

## Lo que dijo Kendry al leerla

Sobre la gente:

> "Los individuos son una parte relevante, porque creo que dan más historias en términos de una pieza de arte que los sistemas que en SimCity funcionaban. Al SimCity ser un juego y estar enfocado en management, ahí tenía mucho más sentido que la gente no tuviera ese tipo de personalidad o cosas que pudieran generar algún tipo de historia. Entonces sí hay una diferencia, pero creo que hay muchísimo valor en las cosas y las lecciones que ellos tuvieron."

También le gustó la idea de los mini juegos hechos con las piezas del motor. Está en [[un-demo-por-sistema|¿Un demo por sistema?]]

## Lo que nos sirve

Lectura de Claude. Nada de esto está decidido.

1. **Una respuesta probada a la pregunta central.** En GlassBox ningún sistema llama a otro. Todos leen y escriben recursos en un lugar común. Si un sistema falta, sus recursos simplemente no se mueven y lo demás sigue. Ver [[como-se-hablan-dos-sistemas-sin-conocerse|¿cómo se hablan dos sistemas sin conocerse?]]
2. **Un antecedente de mundos dentro de mundos.** Las cajas dentro de cajas.
3. **Un aviso.** El motor más parecido al que queremos funcionó tratando a la gente como cantidades. Lo que GWD quiere, individuos profundos sobre un motor general, no lo encontré hecho en ninguna de las fuentes. [[dwarf-fortress|Dwarf Fortress]] tiene los individuos sin el motor general; GlassBox tiene el motor general sin los individuos.
4. **El vocabulario primero.** Tres palabras fijas antes de dibujar nada complejo. Nosotros todavía no hemos escogido ni la palabra para [[ser|Ser]].
5. **Una forma de estudiar Inisherin.** Gingold hizo sus diagramas mirando un programa que ya existía, para entenderlo. Lo mismo se podría hacer con Inisherin.
