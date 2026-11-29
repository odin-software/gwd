---
tipo: fuente
clase: patron
fecha: 2026-11-29
estado: primera pasada
trajo: Claude lo citó de memoria; Kendry pidió seguir por ahí
---

# ECS (entity-component-system)

Una forma de organizar un programa que nació en los videojuegos. Claude lo había citado de memoria como base de [[d-0002-un-sistema-aplica-donde-existe-lo-que-necesita|D-0002]]. Kendry, después de leer [[dwarf-fortress|Dwarf Fortress]], dijo:

> "La idea del ECS creo que encaja bien con lo que estamos diciendo, por eso del prender y apagar los componentes y sistemas. Entonces podríamos seguir viendo eso por ahí, por ahora."

Esta nota es la primera vez que se lee en fuentes.

## Fuentes

1. **Sander Mertens, "Entity Component System FAQ".** Una guía de preguntas y respuestas escrita por el autor de Flecs, una de las bibliotecas de ECS más usadas. https://github.com/SanderMertens/ecs-faq
2. **El manual de relaciones de Flecs**, del mismo autor. https://www.flecs.dev/flecs/md_docs_2Relationships.html
3. **Adam Martin, "Entity Systems are the future of MMOG development"**, partes 1 y 2 (2007). Los artículos que hicieron conocida la idea. https://t-machine.org/index.php/2007/09/03/entity-systems-are-the-future-of-mmog-development-part-1/

Las tres fuentes son de gente que promueve ECS. Falta leer a alguien que lo critique.

## Qué es

Tres piezas, según la fuente 1:

- **Entidad.** Un identificador y nada más. Representa una cosa del mundo.
- **Componente.** Un dato sin comportamiento que se le pone o se le quita a una entidad. Una entidad puede tener ninguno o muchos, y puede cambiarlos mientras el programa corre.
- **Sistema.** Una función que se aplica a todas las entidades que tengan cierto conjunto de componentes.

Adam Martin lo explica con una bicicleta. Una bicicleta es de metal, la puede usar una persona, es un medio de transporte, se puede comprar y vender. Cada una de esas facetas es un componente. La bicicleta no es "de un tipo": es la suma de sus facetas.

### Un ejemplo en términos de GWD

Ejemplo de Claude, para pensar. No es un diseño.

| Entidad | Hambre | Cansancio | Miedo | Memoria | Vínculos |
|---|---|---|---|---|---|
| Una persona | sí | sí | sí | sí | sí |
| Un caballo | sí | sí | sí | algo | no |
| Una hormiga | sí | no | no | no | no |

El sistema de hambre corre sobre las tres filas, porque las tres tienen Hambre. El sistema de vínculos corre solo sobre la persona. Nadie etiquetó a la hormiga como "no inteligente": simplemente no tiene esa columna.

## Lo que dice la fuente que nos toca

**Un sistema nuevo encuentra solo a quién aplicarse.**

> "Se pueden introducir sistemas nuevos en cualquier etapa del desarrollo, y automáticamente se emparejan con cualquier entidad, existente o nueva, que tenga los componentes correctos."

**Evita decidir de antemano qué se relaciona con qué.** Entre las ventajas que lista Adam Martin: evita "el problema 'imposible' de fijar en el código todas las relaciones entre entidades al principio del proyecto".

**Las relaciones entre dos entidades.** Es una extensión del modelo básico, que no todas las bibliotecas traen. A una entidad se le agrega un par: el tipo de relación y con quién. El ejemplo de la fuente:

```
alice.add<Likes>(bob)
```

El manual dice que sirve para describir "desde jerarquías hasta inventarios o relaciones de comercio entre jugadores".

**Puede haber varios mundos.** "Un mundo es el contenedor de todos los datos. Las bibliotecas de ECS suelen permitir que una misma aplicación tenga varios mundos."

**Sirve fuera de los videojuegos.** La fuente dice que sí y que ya se ha hecho.

## Lo que la fuente dice que no hace bien

- No es bueno para estructuras muy especializadas, como las que organizan el espacio. Esas suelen vivir aparte.
- "Las reglas son fáciles de aprender. Aplicarlas bien toma práctica."

## Dos cosas que se llaman igual

Tarn Adams ya lo había advertido en su entrevista: hay gente que dice ECS para hablar de **flexibilidad** (partes que se prenden y apagan) y gente que lo dice para hablar de **velocidad** (cómo se acomodan los datos en la memoria). A GWD le interesa lo primero. Buena parte de lo que se escribe sobre ECS trata de lo segundo.

## Lo que nos sirve

Lectura de Claude. Nada de esto está decidido.

1. **Confirma [[d-0002-un-sistema-aplica-donde-existe-lo-que-necesita|D-0002]].** La decisión que tomamos es, casi palabra por palabra, la definición de un sistema en ECS.
2. **Es la misma respuesta a la pregunta central, por otro camino.** En ECS dos sistemas no se llaman: uno escribe un componente y otro lo lee. El lugar común son los componentes. Es lo que ya habíamos visto en [[simcity|SimCity]] con mapas y con recipientes. Ver [[como-se-hablan-dos-sistemas-sin-conocerse|¿cómo se hablan dos sistemas sin conocerse?]]
3. **Las relaciones cubren lo que faltaba.** La duda que quedó abierta era qué sería "el lugar común" cuando lo que une a dos personas no es una cantidad. Un par como "María quiere a Juan" es un dato que cualquier sistema puede leer.
4. **Varios mundos en una aplicación** es un antecedente de mundos dentro de mundos, igual que las cajas de GlassBox.

## Lo que ECS no nos da

Opinión de Claude, de memoria y sin fuente.

- **No dice qué sistemas existen ni qué hacen.** Ordena la casa; no la diseña.
- **Esconde quién le escribe a quién.** Cuando todo se comunica por datos compartidos, ya no se ve a simple vista qué sistema afecta a cuál. Es el mismo problema que Librande le veía al wiki. Su remedio también puede ser el nuestro: dibujarlo.

## Lo que falta

- Leer una crítica de ECS.
- Leer el artículo de Mertens sobre construir juegos con relaciones.
