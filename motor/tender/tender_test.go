package tender

import (
	"math"
	"testing"
)

func TestExpCercaDeLaDeGo(t *testing.T) {
	for _, y := range []float64{-50, -10, -3.3, -1, -0.5, -1e-3, 0, 1e-4, 0.3, 1, 2.5, 10, 40} {
		got, want := Exp(y), math.Exp(y)
		if math.Abs(got-want) > 1e-14*math.Max(1, want) {
			t.Errorf("Exp(%g) = %.17g, math.Exp da %.17g", y, got, want)
		}
	}
}

func TestDosTercios(t *testing.T) {
	// En el tiempo de "dos tercios" queda un tercio del camino.
	if f := Factor(180, 180); math.Abs(f-1.0/3) > 1e-15 {
		t.Errorf("Factor(180,180) = %g", f)
	}
	// Dos pasos de medio tiempo dan lo mismo que uno entero.
	a := Hacia(Hacia(10, 40, Factor(15, 7.5)), 40, Factor(15, 7.5))
	b := Hacia(10, 40, Factor(15, 15))
	if math.Abs(a-b) > 1e-12 || math.Abs(b-30) > 1e-12 {
		t.Errorf("medio y medio: %g; entero: %g; esperado 30", a, b)
	}
}
