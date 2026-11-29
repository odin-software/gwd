---
tipo: fuente
clase: juego
autor: Tarn Adams (Bay 12 Games)
fecha: 2026-11-29
estado: primera pasada
trajo: Kendry
---

# Dwarf Fortress

Simulador de un mundo de fantasía, en desarrollo desde 2002 por una sola persona, Tarn Adams. Kendry lo trajo como referencia: "es un simulador que se parece un poco a lo que yo quisiera hacer, pero tal vez difieran algunas cosas que son muy importantes."

Esta nota es una primera pasada. Cubre lo que el autor ha contado sobre cómo está hecho. Falta jugarlo o verlo funcionar, y falta entender cómo sigue viviendo el mundo que el jugador no está mirando.

## Fuentes

1. **Tarn Adams, "Simulation Principles from Dwarf Fortress"**, capítulo 41 de *Game AI Pro 2* (2015). Tres páginas, escritas por él. Copia en `recursos/originales/dwarf-fortress-principios-tarn-adams-2015.pdf`. Original: http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter41_Simulation_Principles_from_Dwarf_Fortress.pdf
2. **Entrevista en el blog de Stack Overflow** (2021), "700,000 lines of code, 20 years, and one developer". https://stackoverflow.blog/2021/12/31/700000-lines-of-code-20-years-and-one-developer-how-dwarf-fortress-is-built/
3. **La wiki de Dwarf Fortress**, hecha por jugadores: páginas *Creature token*, *Vermin* y *Raw file*. https://dwarffortresswiki.org — Es fuente secundaria; describe archivos que vienen con el juego.

## Los cuatro principios de Tarn Adams

Los dice él mismo, en la fuente 1.

1. **No planifiques de más tu modelo.** "Es mejor tener algo corriendo tan pronto como puedas y trabajar desde ahí hasta que estés satisfecho. En vez de planificar de más el modelo, constrúyelo iterando."
2. **Descompón el sistema y entiéndelo.** No generes el resultado final directamente. Su ejemplo: en vez de pintar los biomas, maneja por separado temperatura, lluvia, elevación y drenaje. "El juego entre esos campos determinó el bioma final, y dio una solución más natural y consistente." Ciertos problemas "se resuelven solos".
3. **No compliques de más.** "No hay razón para tener 50 variables modelando un aspecto del juego si no todas tienen un impacto que importe. Opera al nivel de lo que el jugador ve, o una capa por debajo."
4. **Basa tu modelo en algo del mundo real.** "Sabemos que el mundo real funciona, así que si te apoyas en la realidad, normalmente puedes lograr que la simulación funcione también." Su ejemplo: los mapas mejoraron mucho cuando incluyó la sombra de lluvia, el lado seco que deja una montaña.

El cuarto es el mismo principio que Kendry puso en la [[vision-fundacional|visión fundacional]].

## Cómo está hecho

Todo esto sale de la fuente 2, salvo donde se indica.

- **Un solo programa, de una sola persona.** C y C++, unas 711 000 líneas. La simulación corre en un solo hilo.
- **El mundo se genera por capas** (fuente 1): un mapa de elevación, luego capas de temperatura, lluvia, drenaje, vegetación y salinidad; de ahí salen los biomas; después ríos, plantas, animales y criaturas; y al final se simula la historia de las civilizaciones, con asentamientos, rutas de comercio y guerras, hasta el momento en que el jugador entra.
- **Las criaturas, materiales y objetos se definen en archivos de texto**, que los jugadores llaman *raws* (fuente 3). Se pueden cambiar sin tocar el programa.
- **El error que él mismo reconoce.** Hizo de los objetos una jerarquía rígida de clases y lo llama un error:

  > "Si quisiéramos generar un objeto que actúa en parte como una cosa y en parte como otra, es mucho más difícil cuando estás encerrado en una jerarquía de clases. Si los distintos componentes simplemente se pueden prender y apagar, es más fácil y te deja hacer más."

  Añade que algunos desarrolladores llaman a eso *entity component system*.

- **"Inteligente" es un alias** (fuente 3). En los *raws*, la etiqueta `[INTELLIGENT]` equivale a dos capacidades juntas: `[CAN_SPEAK]`, que permite hablar y hacer amigos, y `[CAN_LEARN]`, que permite ganar habilidades y tener oficio. Una criatura puede tener una sin la otra. Con cualquiera de las dos puede tener valores y metas.
- **Las criaturas pequeñas son otra clase de cosa** (fuente 3). Ratas, murciélagos y lagartos son *vermin*: no pelean, y no se reproducen, sino que "aparecen" en su ambiente. Su ficha solo trae la descripción de la especie, sin nada individual. Por lo que Claude recuerda, los insectos también caen aquí; el trozo leído no lo dice y queda sin verificar.

## Un ejemplo de sistemas que se cruzan

El error favorito de Tarn Adams (fuente 2): los gatos aparecían muertos en la taberna. La cerveza derramada se les pegaba en las patas; al limpiarse la tragaban; y un número mal puesto hacía que eso bastara para una intoxicación. Nadie programó "los gatos se emborrachan". Tres partes que no se conocían entre sí (lo que se derrama, cómo se asea un gato, qué le hace el alcohol a un cuerpo) se encontraron solas.

## En qué se parece a GWD y en qué no

Lectura de Claude.

| | Dwarf Fortress | GWD, según la visión |
|---|---|---|
| Individuos con nombre, memoria y vínculos | Sí | Sí |
| Basado en cómo funciona el mundo real | Sí, es su principio 4 | Sí |
| Cosas definidas en datos, fuera del programa | Sí: criaturas, materiales, objetos | Sí |
| Mundos de distinto tipo | No encontré evidencia. Genera mundos infinitos, pero todos de fantasía y con los mismos sistemas | Es la idea central |
| Sistemas que se pueden quitar o poner | No encontré evidencia | [[las-tres-ideas\|Idea 2]] |

Es la referencia más cercana a GWD en lo que simula, y no lo es en la forma: es un mundo muy profundo, no un motor para hacer mundos.

## Lo que nos sirve

Lectura de Claude. Nada de esto está decidido.

1. **Apoya [[d-0002-un-sistema-aplica-donde-existe-lo-que-necesita|D-0002]].** El autor de un simulador conocido por lo profundo de sus individuos dice que encerrar las cosas en tipos fue un error y que lo correcto son partes que se prenden y se apagan. Y en su juego "inteligente" es un alias de dos capacidades, no una caja.
2. **Da una respuesta a [[simular-la-colonia-o-cada-hormiga|¿simular la colonia o cada hormiga?]]** Él trata a las criaturas pequeñas como una clase aparte y más simple. Es la opción B que propuso Kendry.
3. **El principio 2 da una pista para [[como-se-hablan-dos-sistemas-sin-conocerse|¿cómo se hablan dos sistemas sin conocerse?]]** Capas separadas que se combinan.

## Lo que dijo Kendry al leerla

- Sobre no planificar de más: "Yo normalmente he sufrido mucho de hacer eso en general, y tal vez haya una oportunidad aquí de enmendarlo." Está en [[destilar-el-motor-de-mundos-concretos|¿Destilar el motor de mundos concretos?]]
- Sobre operar al nivel de lo que se ve: propuso que lo que está muy por debajo se genere solo cuando alguien vaya a verlo. Está en [[simular-la-colonia-o-cada-hormiga|¿Simular la colonia o cada hormiga?]]
- Sobre los componentes que se prenden y apagan: le encaja, y pidió seguir por ahí. Salió la nota de [[ecs|ECS]].

## Dos tensiones con lo que estamos haciendo

1. **"No planifiques de más."** Nosotros estamos pensando antes de construir. Su consejo es tener algo corriendo pronto. Toca la pregunta [[destilar-el-motor-de-mundos-concretos|¿destilar el motor de mundos concretos?]]
2. **"Opera al nivel de lo que el jugador ve, o una capa por debajo."** Los microorganismos de una planta están varias capas por debajo de lo que alguien ve en Inisherin. Su consejo sería no simularlos mientras nadie mira.
