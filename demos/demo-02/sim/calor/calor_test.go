package calor

import (
	"math"
	"testing"

	"gwd/demo-01/sim/comun"
	"gwd/demo-02/sim/lugar"
	"gwd/demo-02/sim/nombres"
)

func sistema(t *testing.T) *Sistema {
	t.Helper()
	l := &lugar.Lugar{Cosas: []lugar.Cosa{
		{Nombre: "acostada", Caben: 1, Mira: 0, Inclinacion: 0},
		{Nombre: "al-este", Caben: 1, Mira: 90, Inclinacion: 90},
		{Nombre: "hueco", Caben: 1, Tapa: []lugar.Tramo{{Desde: 0, Hasta: 360, Altura: 90}}},
		{Nombre: "tapada-al-sur", Caben: 1, Tapa: []lugar.Tramo{{Desde: 300, Hasta: 30, Altura: 50}}},
	}}
	cfg := Config{RepasoHoras: 48, PasoMinutos: 1, Sol: Sol{LlenoDesdeAltura: 30, CubiertoDeja: 0.25},
		Materiales: map[string]Material{"m": {SumaSolLleno: 30, DosTerciosHoras: 3, DosTerciosConLluviaMinutos: 15}},
		Cosas:      map[string]string{"acostada": "m", "al-este": "m", "hueco": "m", "tapada-al-sur": "m"}}
	s, err := Nuevo(cfg, l)
	if err != nil {
		t.Fatal(err)
	}
	return s
}

// Regla 1.
func TestCuantoSolLeDa(t *testing.T) {
	s := sistema(t)
	sol := func(i int, e entradas) float64 { return s.solDe(&s.cosas[i], e) }
	cerca := func(a, b float64) bool { return math.Abs(a-b) < 1e-9 }
	alto := entradas{altura: 90, rumbo: 180, aire: 30}
	if !cerca(sol(0, alto), 1) {
		t.Errorf("sol en el cenit, cara acostada: %g", sol(0, alto))
	}
	if sol(2, alto) != 0 {
		t.Error("al hueco le da el sol")
	}
	// Sol bajo: 15 grados da la mitad por la altura, y por el ángulo sen(15) en la acostada.
	bajo := entradas{altura: 15, rumbo: 90, aire: 30}
	if want := 0.5 * math.Sin(15*math.Pi/180); math.Abs(sol(0, bajo)-want) > 1e-9 {
		t.Errorf("sol bajo en la acostada: %g, esperado %g", sol(0, bajo), want)
	}
	// La pared que mira al este recibe el sol de la mañana de frente, y nada en la tarde.
	if sol(1, bajo) <= sol(0, bajo) {
		t.Error("la pared al este no recibe más sol de mañana que la acostada")
	}
	if sol(1, entradas{altura: 40, rumbo: 260, aire: 30}) != 0 {
		t.Error("a la pared al este le da el sol de la tarde")
	}
	// Las nubes dejan pasar una parte; la lluvia y la noche, nada.
	if !cerca(sol(0, entradas{altura: 90, nubes: 1}), 0.25) {
		t.Error("con el cielo cubierto no llega una cuarta parte")
	}
	if sol(0, entradas{altura: 90, lluvia: 0.5}) != 0 || sol(0, entradas{altura: -5}) != 0 {
		t.Error("le da el sol con lluvia o de noche")
	}
	// Lo que tapa: por el norte (300 a 30, pasando por 0) y por debajo de 50 grados.
	if sol(3, entradas{altura: 40, rumbo: 10}) != 0 || sol(3, entradas{altura: 40, rumbo: 180}) == 0 || sol(3, entradas{altura: 60, rumbo: 10}) == 0 {
		t.Error("el tramo que pasa por el norte no tapa lo que debe")
	}
}

// Reglas 2 a 4 con un mundo de mentira: aire fijo, sol de lleno, y una hora de lluvia.
func TestLlegaDespacioYLaLluviaLaEnfria(t *testing.T) {
	s := sistema(t)
	lluviaDesde := int64(10 * 3600000)
	pasado := func(inst int64) *comun.Pizarra {
		p := comun.Nueva(inst)
		p.Valores["temperatura"] = 30
		p.Valores["sol_altura"] = 90
		p.Valores["nubes"] = 0
		if inst >= lluviaDesde && inst < lluviaDesde+3600000 {
			p.Valores["lluvia"] = 2
		}
		return p
	}
	calor := func(inst int64) float64 {
		p := pasado(inst)
		s.Escribir(p, pasado)
		return p.Valores[nombres.DeCosa("acostada", nombres.Calor)]
	}
	// Después de muchas horas de sol de lleno, la acostada está en aire + 30; el hueco, en el aire.
	if c := calor(lluviaDesde - 1); math.Abs(c-60) > 0.1 {
		t.Errorf("antes de la lluvia: %.2f, esperado 60", c)
	}
	// A los 15 minutos de lluvia recorrió dos tercios hacia el aire.
	if c := calor(lluviaDesde + 15*60000); math.Abs(c-40) > 0.5 {
		t.Errorf("a los 15 minutos de lluvia: %.2f, esperado 40", c)
	}
	// Sin lluvia, en 3 horas recorre dos tercios de vuelta.
	fin := lluviaDesde + 3600000
	c0 := calor(fin)
	if c := calor(fin + 3*3600000); math.Abs(c-(60-(60-c0)/3)) > 0.5 {
		t.Errorf("3 horas después: %.2f, esperado %.2f", c, 60-(60-c0)/3)
	}
}

// Lo repasado se olvida siempre igual: el tramo más lejos del que se pide, sin depender del
// orden del mapa. Con repaso de 48 h, las anclas caen cada día y dos días antes del instante.
func TestOlvidaSiempreElMasLejos(t *testing.T) {
	for vuelta := 0; vuelta < 20; vuelta++ {
		s := sistema(t)
		pasado := func(inst int64) *comun.Pizarra {
			p := comun.Nueva(inst)
			p.Valores["temperatura"] = 30
			return p
		}
		for _, d := range []int64{10, 13, 16, 19, 22, 4} {
			s.Escribir(pasado(d*86400000), pasado)
		}
		// Anclas 8, 11, 14 y 17; al pedir la 20 se olvida la 8; al pedir la 2, la 20.
		want := map[int64]bool{2: true, 11: true, 14: true, 17: true}
		if len(s.tramos) != 4 {
			t.Fatalf("quedaron %d tramos", len(s.tramos))
		}
		for k := range s.tramos {
			if !want[k/s.medio] {
				t.Fatalf("vuelta %d: quedó el ancla del día %d", vuelta, k/s.medio)
			}
		}
	}
}
