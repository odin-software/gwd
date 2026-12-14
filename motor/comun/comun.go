// Package comun es el lugar común: la pizarra donde cada sistema deja sus datos y de donde
// lee los de los demás. Ningún sistema importa a otro; todos importan solo esto.
//
// Un sistema dice qué nombres lee y cuáles deja. Si lo que lee no está (porque el sistema que
// lo deja no existe en este mundo), sigue con lo que haya.
package comun

import "time"

// Elemento es una cosa de una lista de la pizarra, con sus valores por nombre (por ejemplo,
// un aguacero de lluvia_cerca con su rumbo, distancia y fuerza).
type Elemento map[string]float64

// Pizarra es lo que hay en el lugar común en un instante.
type Pizarra struct {
	// Instante lo pone el reloj del taller: milisegundos desde 1970 en hora universal.
	Instante int64
	// Momento lo deja el sistema de tiempo: la fecha y la hora del lugar. Si no hay sistema de
	// tiempo, queda en cero.
	Momento time.Time
	Valores map[string]float64
	Listas  map[string][]Elemento
}

// Nueva da una pizarra vacía para un instante.
func Nueva(instante int64) *Pizarra {
	return &Pizarra{Instante: instante, Valores: map[string]float64{}, Listas: map[string][]Elemento{}}
}

// Valor lee un dato; el segundo resultado dice si alguien lo dejó.
func (p *Pizarra) Valor(nombre string) (float64, bool) {
	v, ok := p.Valores[nombre]
	return v, ok
}

// ValorO lee un dato, o da el valor de reemplazo si nadie lo dejó.
func (p *Pizarra) ValorO(nombre string, reemplazo float64) float64 {
	if v, ok := p.Valores[nombre]; ok {
		return v
	}
	return reemplazo
}

// Pasado deja a un sistema leer la pizarra como estaba en un instante anterior, con lo que
// dejan los sistemas que corren antes que él. Es lo que usa un sistema con memoria, como
// mojarse, para repasar las horas anteriores (D-0020).
type Pasado func(instante int64) *Pizarra

// Sistema es una regla del mundo que lee de la pizarra y deja en ella.
type Sistema interface {
	Nombre() string
	Lee() []string
	Deja() []string
	// Escribir deja en la pizarra lo de este sistema para el instante de la pizarra.
	Escribir(p *Pizarra, pasado Pasado)
}

// Necesita lo tiene el sistema que no puede seguir sin ciertos datos de la pizarra: no tienen un
// valor de reemplazo que tenga sentido. Al armar el mundo, cada uno tiene que dejarlo un sistema
// que corre antes que él (lo revisa motor/armar). Es opcional: los demás siguen con lo que haya.
type Necesita interface {
	Necesita() []string
}

// ---- Lo que un sistema le explica al contrato (A-0012, punto 3) -----------------------------
//
// El servidor del motor (motor/servir) arma los datos del contrato de un demo con su archivo de
// contrato. Lo que en la pizarra no se lee tal cual se lo pregunta a los sistemas por estas
// interfaces. Ninguna es obligatoria: un sistema que no tiene nada que explicar no las tiene.

// Palabras lo tiene un sistema que deja en la pizarra como número algo que en el contrato es
// texto (dónde está un ente, si hay rayos).
type Palabras interface {
	// Palabras da cómo se dice en palabras un valor del nombre de la pizarra, o nil si ese
	// nombre no es de este sistema. Se pide una vez por nombre, y lo que da se usa en cada
	// momento, también desde varias goroutines a la vez.
	Palabras(nombre string) func(v float64) string
}

// Fijos lo tiene quien sabe, por su configuración, datos de una cosa o de un ente que no cambian
// con el tiempo (el tope de lo verde de una mata, el tamaño de un ente).
type Fijos interface {
	// Fijo da el dato con ese nombre, escrito como los de la pizarra ("ente:garza:tamano"): un
	// float64 o un string. El segundo resultado es false si no lo sabe.
	Fijo(nombre string) (any, bool)
}

// ConEntes lo tiene el sistema que dice qué entes hay en el mundo.
type ConEntes interface {
	// Entes da sus nombres, en el orden de su configuración.
	Entes() []string
}
