package clima_test

// El contrato del Demo 1 no tiene rayos: su mundo no los deja. Cómo salen los rayos en un mundo
// que sí los trae se prueba en el motor (motor/clima/rayos_test.go).

import (
	"testing"
	"time"

	"gwd/demo-01/sim/armar"
	"gwd/motor/clima"
	"gwd/motor/comun"
)

// Santo Domingo no deja rayos en la pizarra.
func TestSinRayosNoHayDato(t *testing.T) {
	m, err := armar.Cargar(rutaSD)
	if err != nil {
		t.Fatal(err)
	}
	for _, n := range m.Clima.Deja() {
		if n == "rayos" {
			t.Fatal("Santo Domingo dice que deja rayos")
		}
	}
	for t0 := time.Date(2026, 8, 1, 0, 0, 0, 0, time.UTC); t0.Month() == 8; t0 = t0.Add(10 * time.Minute) {
		p := comun.Nueva(0)
		p.Momento = t0
		m.Clima.Escribir(p, nil)
		if _, ok := p.Valores["rayos"]; ok {
			t.Fatal("Santo Domingo dejó rayos en la pizarra")
		}
		if m.Clima.Estado(t0).Rayos != clima.RayosNo {
			t.Fatal("Santo Domingo dio rayos")
		}
	}
}
