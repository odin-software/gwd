---
tipo: pregunta
fecha: 2026-11-29
estado: abierta
planteo: Claude
---

# ¿Cómo se hablan dos sistemas sin conocerse?

## La pregunta

Si Transporte puede estar en un [[mundo|mundo]] y faltar en otro, los demás [[sistema|sistemas]] no pueden depender de él directamente. ¿Cómo se comunica un sistema con otro de forma que el mundo siga funcionando cuando uno falta?

## Por qué importa

Es la idea 2 de [[las-tres-ideas|Las tres ideas]] y el corazón del proyecto. Casi todo lo demás depende de la respuesta. En Inisherin, hoy, las piezas se conocen entre sí directamente; por eso el pueblo está hecho a la medida.

## Lo que hay hasta ahora

- [[d-0002-un-sistema-aplica-donde-existe-lo-que-necesita|D-0002]] dice a quién le aplica un sistema. No dice cómo se hablan entre ellos.
- La charla [[one-page-designs-stone-librande|One-Page Designs (Stone Librande)]] muestra una herramienta que puede servir para pensarlo: una matriz donde cada casilla dice qué pasa cuando una cosa se encuentra con otra. Una matriz de sistema contra sistema obligaría a contestar cada cruce, incluidos los que nadie pensó.

## Lo que encontramos al investigar

Las referencias estudiadas resuelven esto de la misma manera: los sistemas no se llaman entre sí. Cada uno lee y escribe en un lugar común, y lo que deja ahí lo recoge quien sepa leerlo.

| Referencia | El lugar común |
|---|---|
| [[simcity\|SimCity]] de 1989 | Mapas: capas de números sobre el terreno. El crimen lee los mapas de población, policía y valor del suelo. |
| GlassBox, el motor del [[simcity\|SimCity]] de 2013 | Recursos en recipientes. La fábrica echa contaminación en un mapa; otra regla la lee. |
| [[ecs\|ECS]], el patrón | Los componentes de cada entidad. Un sistema escribe un componente y otro lo lee. |
| [[dwarf-fortress\|Dwarf Fortress]] | Capas separadas (temperatura, lluvia, drenaje) cuyo cruce da el bioma. Y el caso de los gatos borrachos: tres partes que se encontraron sin conocerse. |

Si un sistema falta, lo que él habría dejado en el lugar común no aparece, y los demás siguen funcionando con lo que haya.

**Lectura de Claude:** es un candidato fuerte a respuesta. No es una decisión. Quedaba la duda de qué sería "el lugar común" cuando lo que une a dos personas no es una cantidad. [[ecs|ECS]] trae una respuesta posible: las relaciones, pares como "María quiere a Juan" que cualquier sistema puede leer.

## Lo que encontramos en Inisherin

En [[inisherin|Inisherin]] hay las dos formas, una al lado de la otra. El clima es preguntado directo por tres sistemas; quitarlo obliga a tocar los tres. Los ánimos leen lo que los demás anotaron en la Crónica; quitarlos no obliga a tocar nada.

También apareció algo que ninguna fuente resolvió: hay reglas del pueblo que hoy viven en el orden en que corren los sistemas. Por ejemplo, que los forasteros entren después de los locales.

## Lo que enseñó construir el Demo 1

Del informe de `chief-of-staff` del 2026-12-08 ([[demo-01-simulacion|La simulación del Demo 1]]), que resolvió el caso de tres sistemas de la manera más simple. No es la respuesta: es la primera vez que se hizo.

- **Funcionó una pizarra con nombres.** Cada sistema dice qué nombres lee y cuáles deja, y ninguno conoce a otro. Lo prueba un mundo donde la lluvia la deja un "cielo de mentira": mojarse no notó la diferencia.
- **Quien lee decide qué hacer si nadie escribe.** Sin clima, mojarse lee "no llueve" y el mundo sigue.
- **Un sistema con memoria necesita leer el pasado.** Aquí salió fácil porque el tiempo y el clima se recalculan desde la fecha. Si dos sistemas con memoria se leyeran uno al otro, habría que guardar la historia.
- **El orden es una regla escondida.** Mojarse corre después del clima porque alguien los puso así. Es lo mismo que se vio en Inisherin. Podría deducirse de lo que cada uno lee y deja; hoy no se deduce.
- **Un nombre mal escrito no se nota:** el que lee recibe su valor de reemplazo y sigue.
- **No todo es un número.** `lluvia_cerca` es una lista, y la pizarra necesitó otro tipo de casilla.

## Para contestarla hace falta

- Decidir dónde vive una regla que hoy depende del orden.
- Dibujarlo. Cuando todo se habla por un lugar común, deja de verse quién afecta a quién.
