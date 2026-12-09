package clima_test

import (
	"testing"
	"time"

	"gwd/demo-01/sim/armar"
	"gwd/motor/clima"
	"gwd/motor/mundo"
)

// Una misma fecha da siempre el mismo día (D-0020): dos climas armados por separado, pedidos en
// órdenes distintos (uno hacia adelante, otro saltando hacia atrás y entre años), dan lo mismo.
func TestUnaFechaDaSiempreElMismoDia(t *testing.T) {
	a, err := armar.Cargar(rutaSD)
	if err != nil {
		t.Fatal(err)
	}
	b, err := armar.Cargar(rutaSD)
	if err != nil {
		t.Fatal(err)
	}
	zona := a.Tiempo.Zona()
	// b ve primero otros años, en desorden, para que sus cachés se llenen de otra manera.
	for _, y := range []int{2090, 1950, 2031, 2026, 1999} {
		b.Clima.Estado(time.Date(y, 7, 1, 12, 0, 0, 0, zona))
	}
	var momentos []time.Time
	for t0 := time.Date(2026, 8, 10, 0, 0, 0, 0, zona); t0.Before(time.Date(2026, 8, 20, 0, 0, 0, 0, zona)); t0 = t0.Add(7 * time.Minute) {
		momentos = append(momentos, t0)
	}
	adelante := make([]clima.Estado, len(momentos))
	for i, m := range momentos {
		adelante[i] = a.Clima.Estado(m)
	}
	for i := len(momentos) - 1; i >= 0; i-- {
		if !igual(adelante[i], b.Clima.Estado(momentos[i])) {
			t.Fatalf("%v sale distinto según el orden en que se pide", momentos[i])
		}
	}
	// Y el mismo 15 de agosto de otro año es otro día.
	if igualDia(a, zona, 2026) == igualDia(a, zona, 2027) {
		t.Error("el 15 de agosto de 2026 y de 2027 dieron lo mismo")
	}
}

func igualDia(m *mundo.Mundo, zona *time.Location, anio int) string {
	s := ""
	for h := 0; h < 24; h++ {
		e := m.Clima.Estado(time.Date(anio, 8, 15, h, 0, 0, 0, zona))
		s += time.Duration(e.Temperatura * 1e6).String()
	}
	return s
}

func igual(a, b clima.Estado) bool {
	if a.Lluvia != b.Lluvia || a.Nubes != b.Nubes || a.Temperatura != b.Temperatura ||
		a.VientoFuerza != b.VientoFuerza || a.VientoRumbo != b.VientoRumbo || a.Rayos != b.Rayos ||
		len(a.LluviaCerca) != len(b.LluviaCerca) {
		return false
	}
	for i := range a.LluviaCerca {
		if a.LluviaCerca[i] != b.LluviaCerca[i] {
			return false
		}
	}
	return true
}

// Los valores quedan dentro de los rangos del contrato.
func TestRangosDelContrato(t *testing.T) {
	m, err := armar.Cargar(rutaSD)
	if err != nil {
		t.Fatal(err)
	}
	zona := m.Tiempo.Zona()
	for t0 := time.Date(2026, 1, 1, 0, 0, 0, 0, zona); t0.Year() == 2026; t0 = t0.Add(10 * time.Minute) {
		e := m.Clima.Estado(t0)
		if e.Lluvia < 0 || e.Nubes < 0 || e.Nubes > 1 || e.VientoFuerza < 0 || e.VientoRumbo < 0 || e.VientoRumbo >= 360 ||
			e.Temperatura < 15 || e.Temperatura > 38 {
			t.Fatalf("%v fuera de rango: %+v", t0, e)
		}
		for _, c := range e.LluviaCerca {
			if c.Distancia <= 0 || c.Distancia > 30 || c.Fuerza <= 0 || c.Rumbo < 0 || c.Rumbo >= 360 {
				t.Fatalf("%v: lluvia_cerca fuera de rango: %+v", t0, c)
			}
		}
	}
}
