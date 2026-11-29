---
tipo: pregunta
fecha: 2026-11-29
estado: abierta (recomendación de Claude, sin decidir)
planteo: Claude
---

# ¿Destilar el motor de mundos concretos?

## La pregunta

¿El motor se diseña de arriba hacia abajo, pensando en todos los mundos posibles, o se va sacando de mundos concretos que ya funcionan?

## La recomendación de Claude

Destilarlo de mundos concretos muy distintos entre sí. El riesgo de diseñar un motor genérico en el aire es que termine sirviendo para todo en teoría y para nada en concreto.

Por eso el ejemplo de las hormigas es valioso: un hormiguero es tan distinto de un pueblo, y está tan estudiado, que lo que los dos tengan en común es lo que de verdad pertenece al motor.

## Lo que encontramos al investigar

Dos autores exitosos trabajaron de formas opuestas:

- **Tarn Adams** ([[dwarf-fortress|Dwarf Fortress]]): "No planifiques de más tu modelo. Es mejor tener algo corriendo tan pronto como puedas y trabajar desde ahí." Trabaja solo.
- **Stone Librande** ([[simcity|SimCity]] de 2013): "Todo el proceso de diseño fue fuertemente de arriba hacia abajo. Empezamos con este documento general y fuimos bajando al detalle." Trabajaba con un equipo grande.

Y el motor GlassBox no nació de SimCity: según su autor, se pensó primero para una posible serie de juegos para móviles y después se redirigió a SimCity.

**Lectura de Claude:** no se contradicen del todo. Librande planificó el diseño del juego; Adams habla de no planificar el modelo antes de verlo correr. La recomendación de arriba sigue en pie, con un matiz: una vista general de GWD en una página, hecha temprano, no estorba.

## La reacción de Kendry

Al leer el consejo de Tarn Adams:

> "Entiendo completamente lo de no planificar de más. Yo normalmente he sufrido mucho de hacer eso en general, y tal vez haya una oportunidad aquí de enmendarlo. Dígase que podríamos, tal vez, tener esos ejemplos bien definidos primero."

**Opinión de Claude:** los ejemplos son los demos de [[d-0005-cada-sistema-se-demuestra-solo-y-acompanado|D-0005]]. Un cuidado: definir bien muchos ejemplos antes de correr ninguno sería planificar de más por otra puerta. Mejor uno a la vez: se define uno pequeño, se hace, se aprende, y con eso se define el siguiente.

## Estado

Kendry dijo que entendía el punto. No lo ha aprobado como forma de trabajar, así que no es una decisión.

## Relacionado

- [[las-tres-ideas|Las tres ideas]]
- [[mundo|Mundo]]
