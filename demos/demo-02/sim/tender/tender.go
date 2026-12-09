// Package tender es el mecanismo que comparten el calor de las cosas y el cuerpo de un ente:
// algo que se acerca a un valor a su ritmo. El ritmo se da como "lo que tarda en recorrer dos
// tercios del camino", como lo dicen las notas de reglas.
//
// Las cuentas no usan math.Exp ni math.Pow: en arm64 y amd64 pueden dar distinto el último
// decimal. Aquí todo es suma, resta, producto y división, cada producto que se suma dentro de
// float64(...), así que da lo mismo en cualquier máquina.
package tender

import "math"

const ln3 = 1.0986122886681098

// Factor dice qué parte del camino falta después de dt, si dos tercios toman dosTercios (en
// las mismas unidades): (1/3)^(dt/dosTercios).
func Factor(dosTercios, dt float64) float64 {
	if dosTercios <= 0 {
		return 0
	}
	return Exp(-float64(dt / dosTercios * ln3))
}

// Hacia mueve x hacia meta, dejando por recorrer la parte f del camino.
func Hacia(x, meta, f float64) float64 {
	return meta + float64((x-meta)*f)
}

const (
	ln2Alto = 6.93147180369123816490e-01
	ln2Bajo = 1.90821492927058770002e-10
)

// Exp es e^y con cuentas que no cambian de una máquina a otra: se parte y en k*ln2 + r, con r
// chico, e^r sale de su serie, y se multiplica por 2^k (exacto).
func Exp(y float64) float64 {
	if y < -700 {
		return 0
	}
	if y > 700 {
		return math.Inf(1)
	}
	k := math.Floor(float64(y/math.Ln2) + 0.5)
	r := y - float64(k*ln2Alto) - float64(k*ln2Bajo)
	// Serie de Taylor hasta r^16/16!; con |r| <= 0.35 el error queda por debajo del último
	// decimal.
	s := 1.0
	for n := 16; n >= 1; n-- {
		s = 1 + float64(float64(r*s)/float64(n))
	}
	return math.Ldexp(s, int(k))
}
