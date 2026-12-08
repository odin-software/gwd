package cuentas

import (
	"math"
	"testing"
)

// Las funciones de ángulos propias dan lo mismo que las de Go, salvo el último decimal.
func TestAngulosComoLosDeGo(t *testing.T) {
	cerca := func(nombre string, a, b float64) {
		if math.Abs(a-b) > 1e-14*math.Max(1, math.Abs(b)) {
			t.Fatalf("%s: %v contra %v", nombre, a, b)
		}
	}
	for i := 0; i < 200000; i++ {
		x := float64(float64(i)*0.00731) - 700
		cerca("Sen", Sen(x), math.Sin(x))
		cerca("Cos", Cos(x), math.Cos(x))
		u := math.Mod(x, 1)
		cerca("Asen", Asen(u), math.Asin(u))
		cerca("Acos", Acos(u), math.Acos(u))
		cerca("Atan2", Atan2(x, 1.7), math.Atan2(x, 1.7))
		cerca("Atan2", Atan2(-1.3, x), math.Atan2(-1.3, x))
	}
}

// El viento gira por el este: de noreste (30) a sur (180) pasando por 90, y de sur a noreste
// también por el este, nunca por el oeste.
func TestGiroPorElEste(t *testing.T) {
	if r := GiroPor(30, 180, 90, 0.5); math.Abs(r-105) > 1e-9 {
		t.Errorf("de 30 a 180 a la mitad: %v", r)
	}
	if r := GiroPor(180, 30, 90, 0.5); math.Abs(r-105) > 1e-9 {
		t.Errorf("de 180 a 30 a la mitad: %v", r)
	}
	// De 300 a 60 el corto pasa por el norte (0), que no es el oeste: va por el corto.
	if r := GiroPor(300, 60, 90, 0.5); math.Abs(r-0) > 1e-9 && math.Abs(r-360) > 1e-9 {
		t.Errorf("de 300 a 60 a la mitad: %v", r)
	}
	// De 240 a 300 el corto cruza el oeste (270): va por el largo, por el este.
	if r := GiroPor(240, 300, 90, 0.5); math.Abs(r-90) > 1e-9 {
		t.Errorf("de 240 a 300 a la mitad: %v", r)
	}
}

func TestEscogerYTabla(t *testing.T) {
	if Escoger([]float64{0, 1, 0}, 0.99) != 1 || Escoger([]float64{1, 1}, 0.6) != 1 || Escoger([]float64{0, 0}, 0.5) != -1 {
		t.Error("Escoger")
	}
	tab := [][2]float64{{0, 0.25}, {0.5, 1}, {1, 3}}
	if Tabla(tab, 0.25) != 0.625 || Tabla(tab, -1) != 0.25 || Tabla(tab, 2) != 3 {
		t.Error("Tabla")
	}
}
