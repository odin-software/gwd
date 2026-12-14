// Package nombres dice cómo se llaman en la pizarra (comun.Pizarra) los datos de cada cosa y
// de cada ente. Es lo único que comparten el calor de las cosas y notar y reaccionar: el nombre
// del dato, no el código del otro (D-0019).
//
// La pizarra solo guarda números. Por eso lo que en el contrato es texto (dónde está
// un ente, qué hace) va en la pizarra como un número de orden, y el sistema que lo deja sabe
// traducirlo a su palabra.
package nombres

// DeCosa es el nombre en la pizarra de un dato de una cosa: "cosa:piedra-alta:calor".
func DeCosa(cosa, dato string) string { return "cosa:" + cosa + ":" + dato }

// DeEnte es el nombre en la pizarra de un dato de un ente.
func DeEnte(ente, dato string) string { return "ente:" + ente + ":" + dato }

// Los datos de cada cosa que deja el calor de las cosas.
const (
	Sol   = "sol"
	Calor = "calor"
)

// Mojado es el dato de una cosa que deja mojarse cuando va uno por cada cosa con el dato
// "mojado" (los Demos 1 y 3). Notar lo lee de la cosa que solo se come con poca agua (D-0052).
const Mojado = "mojado"

// Los datos de cada ente que deja notar y reaccionar. Donde, Hace, Ante y Manda van como
// número de orden (ver el paquete notar); Donde y Ante valen -1 cuando no hay.
const (
	Donde = "donde"
	Hace  = "hace"
	Ante  = "ante"
	Manda = "manda"
)

// Rayos es el dato del cielo que deja el clima desde m-0016 (contrato del Demo 2, versión 2).
const Rayos = "rayos"
