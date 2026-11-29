---
tipo: fuente
clase: proyecto propio
autor: Kendry y Laura
fecha: 2026-11-29
estado: primera pasada (solo cómo se hablan las piezas)
trajo: Kendry
---

# Inisherin

El pueblo de Irlanda de 1900 que Kendry y Laura tienen vivo en inisherin.xyz. Es el primer mundo concreto del que GWD puede aprender ([[d-0006-inisherin-sigue-y-gwd-va-aparte|D-0006]]).

Kendry lo describe como "muy tailor-made". Esta nota mira en qué consiste eso exactamente: cómo se hablan hoy sus piezas. Es la pregunta central de GWD vista en un caso real: [[como-se-hablan-dos-sistemas-sin-conocerse|¿cómo se hablan dos sistemas sin conocerse?]]

## Qué se miró y cómo

- El código de la rama `main`, en el commit `51b0523`, el 29 de noviembre de 2026.
- Solo se leyó. No se cambió nada en Inisherin.
- Se miró qué pieza conoce a cuál, el paso principal de la simulación y lo que guarda cada persona. No se estudió cómo decide una persona ni ningún sistema por dentro.

Esto describe cómo está hecho hoy. No es una crítica ni una propuesta para Inisherin: lo que se haga allá se decide allá, con Laura.

## Las piezas

Inisherin tiene 26 piezas. La simulación son unas 11 000 líneas; el resto es el cuaderno, el servidor y la vista.

Hay tres grupos:

- **La base**, que casi todos usan: los Ajustes (los números del pueblo), el mundo (el mapa y los lugares), el calendario, la persona y sus necesidades.
- **Los sistemas con pieza propia**: vínculos, clima, eventos, la Crónica, el periódico, la forma de decidir.
- **Una pieza central**, que se llama `living`. Tiene unas 4 500 líneas, cuatro de cada diez de la simulación. Conoce a otras 13 piezas y es la que corre todo.

Dentro de `living` viven, como archivos, casi todos los demás sistemas: comida, ánimos, vivienda, bebés, nacimientos, muertes, migración, parejas, conversaciones.

```mermaid
graph TD
  servidor --> living
  living --> decidir
  living --> vinculos
  living --> eventos
  living --> clima
  living --> cronica
  living --> persona
  living --> mundo
  cronica --> periodico
  cronica --> salud
  decidir --> persona
  decidir --> eventos
  vinculos --> persona
  vinculos --> cronica
  eventos --> persona
  persona --> necesidades
  persona --> mundo
  mundo --> ajustes
  clima --> calendario
  calendario --> ajustes
```

El dibujo está simplificado: `living` conoce a 13 piezas y aquí se muestran 7.

## En qué consiste lo "tailor-made"

Lectura de Claude. Son tres cosas.

### 1. El orden está escrito a mano en un solo lugar

Cada minuto del pueblo corre una función que es una lista fija. A medianoche hace catorce cosas, una detrás de otra y siempre en ese orden: bajan los ánimos, cumpleaños, nacimientos, obras de casas, parejas que buscan casa, llega el de fuera, llegan forasteros, y así. Después, cada minuto: suben las necesidades, se encuentra la gente, se cocina, se revisan los eventos.

El orden importa y está explicado en comentarios. Por ejemplo, los forasteros entran después de los del pueblo, para que ocupen solo las casas que ningún local reclamó.

Agregar un sistema es encontrar en qué renglón de esa lista va.

### 2. La persona y el pueblo cargan con algo de cada sistema

Una persona tiene unos cuarenta datos. Muchos son la huella de un sistema en particular:

| Dato de la persona | Sistema que lo puso |
|---|---|
| El día que faltó a la cena | Comida |
| El pueblo de su novio de fuera | Parejas |
| Quién lo carga, quién lo cuida | Bebés |
| Si dejó el trabajo por un bebé | Familias |
| Desde cuándo espera casa | Vivienda |
| Conversaciones usadas hoy | Conversaciones |
| Su ánimo y qué lo estresa | Ánimos |

El pueblo hace lo mismo: guarda las despensas de Comida, las obras de Vivienda, los bebés en brazos, el clima del día.

Cada sistema nuevo le agregó datos a la persona y al pueblo. Para quitar un sistema habría que ir sacando sus datos de los dos.

### 3. Los sistemas se preguntan directo

El clima es el sistema más nuevo. Tres sistemas le preguntan directamente qué tiempo hace: Comida, para saber si hay día de lago; Eventos, para saber si la fiesta va adentro o afuera; y Vivienda, para saber si la tormenta paró la obra.

Si el clima no existiera, esos tres sistemas no funcionarían tal como están escritos.

## Lo que ya funciona como GWD quiere

Inisherin ya tiene cosas que van en la dirección de GWD.

- **Los Ajustes.** Los números del pueblo viven en un solo archivo, fuera de las reglas. Es "mismo sistema, otra configuración", la idea 1 de [[las-tres-ideas|Las tres ideas]].
- **La simulación separada de la vista**, y pasos repetibles. Viene de Ocity; ver [[metro-y-ocity|Metro y Ocity]].
- **La Crónica ya es un lugar común.** Cuando alguien nace, muere o se muda, el sistema que lo provocó lo anota en la Crónica. Los Ánimos no son llamados por cada sistema: al final de cada minuto leen lo que se anotó y deciden cómo se siente cada quien. El periódico y la nota de salud también leen de ahí. Es exactamente lo que encontramos en [[simcity|SimCity]] y en [[ecs|ECS]], ya funcionando en un caso.

El tercer punto importa. Dentro de Inisherin hay las dos formas de hablarse, una al lado de la otra:

| | Clima | Ánimos |
|---|---|---|
| Cómo se entera de lo demás | Los otros le preguntan directo | Lee lo que los otros anotaron |
| Si se quita | Hay que tocar tres sistemas | No hay que tocar ninguno; nadie lo llama |

## Lo que esto le dice a GWD

Lectura de Claude. Nada está decidido.

1. **"Tailor-made" tiene tres partes concretas**: el orden a mano, los datos de cada sistema regados en la persona, y las preguntas directas. Cada una tiene su contraparte en lo estudiado: los datos regados son lo que [[ecs|ECS]] separa en componentes; las preguntas directas son lo que el lugar común evita.
2. **El orden a mano es la parte que ninguna fuente nos resolvió.** Que los forasteros entren después de los locales es una regla del pueblo, y hoy vive en el orden de una lista. En un motor donde los sistemas se prenden y apagan, habrá que decidir dónde vive una regla así.
3. **La Crónica es una pista propia.** No hay que traer la idea de afuera: ya está en casa y funciona.

## Lo que falta

- Cómo decide una persona qué hacer.
- Cada sistema por dentro.
- Una página dibujada de verdad. El diagrama de arriba es un borrador para ver si esta forma de mirar sirve.
