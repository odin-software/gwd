---
tipo: decision
numero: 2
fecha: 2026-11-29
estado: vigente, se revisa al investigar
propuso: Claude, a partir de una duda de Kendry
aprobo: Kendry
---

# D-0002 — Un sistema aplica donde existe lo que necesita

## La duda de Kendry

Una hormiga y una persona no se pueden simular igual. Las hormigas y las aves siguen patrones que se pueden investigar y definir; los humanos tienen muchas más cosas que podrían hacer. Kendry propuso dos caminos:

- **A.** Dividir los [[sistema|sistemas]] entre los que son para agentes inteligentes y los que son para otros agentes.
- **B.** Que los sistemas apliquen solo a los agentes inteligentes, y que lo de las hormigas o las aves sea algo aparte que GWD también sabe hacer.

## Qué se decidió

No se dividen los [[ser|seres]] en inteligentes y no inteligentes. Se distinguen dos clases de sistemas:

- **Sistemas del mundo** (tiempo, clima, espacio, recursos): aplican a todo lo que existe en ese mundo.
- **Sistemas que piden algo del ser**: cada uno aplica solo a quien tiene lo que necesita.

Ejemplo: Vínculos necesita reconocer individuos y recordarlos. La hormiga no lo tiene, así que Vínculos no le aplica. Un caballo tendría una parte.

## Por qué

1. **Hay seres en el medio.** En Mongolia 1600 el caballo es central: reconoce a su jinete, tiene miedo y cansancio, pero no tiene oficio ni horario. Un perro o un cuervo tampoco caben limpio en dos cajas. Es una escala.
2. **Hay sistemas que le tocan a todo.** La lluvia cae sobre las hormigas; el día y la noche mueven a las aves. Si los sistemas fueran solo para agentes inteligentes, las hormigas de una planta no vivirían en el mismo mundo que la gente, y la idea de acercarse a verlas pide que sí.
3. **Es la misma regla de la idea 2.** Un sistema que puede estar o no estar en un mundo, y un sistema que le aplica o no a un ser, son el mismo mecanismo. Ver [[las-tres-ideas|Las tres ideas]].

Un matiz que salió en la conversación: en una simulación la persona no es más azarosa que la hormiga. En cada decisión suya pesan más cosas (hambre, amigos, trabajo, recuerdos), y por eso se ve menos predecible.

## Lo que queda de la opción B

En un hormiguero lo interesante no es cada hormiga, es la colonia. Puede que lo correcto sea simular la colonia como unidad. Eso no se decidió: quedó como pregunta en [[simular-la-colonia-o-cada-hormiga|¿simular la colonia o cada hormiga?]]

## De dónde sale la idea

Los motores de videojuegos usan un patrón llamado ECS (*entity-component-system*) que funciona así: las entidades tienen componentes, y cada sistema actúa sobre las entidades que tienen los componentes que él necesita. Claude lo citó de memoria; está en [[por-investigar|Por investigar]] para leerlo en serio antes de apoyarnos en él.

## Evidencia encontrada después

Agregado el mismo 29 de noviembre, tras estudiar [[dwarf-fortress|Dwarf Fortress]]:

- Tarn Adams dice que organizar sus objetos en tipos rígidos fue un error, y que lo correcto son componentes que "se pueden prender y apagar". Él mismo lo relaciona con ECS.
- En Dwarf Fortress la etiqueta `[INTELLIGENT]` es un alias de dos capacidades separadas: hablar y aprender. Una criatura puede tener una sin la otra.

Las dos cosas van en la dirección de esta decisión.

Después se leyó [[ecs|ECS]] en sus fuentes. Su definición de sistema es casi la misma que esta decisión: una función que se aplica a todas las entidades que tengan cierto conjunto de componentes.

## Qué la haría cambiar

- Que al investigar ECS o Dwarf Fortress aparezca un límite que no vimos.
- Que al estudiar hormigas o aves resulte que no comparten con las personas ni siquiera los sistemas del mundo.
