package energia

import (
	"math"
	"testing"

	"gwd/motor/comun"
)

func sistema(t *testing.T) *Sistema {
	t.Helper()
	cfg := Config{Entes: []Ente{{Nombre: "e", TopeMJ: 10, VivirMJDia: 2.4, CaminarMJKm: 1, PedirMJ: 0.5,
		Come:         []Comida{{Reserva: "verde", BocadoKgHora: 1, RindeMJKg: 10}, {Reserva: "seco", BocadoKgHora: 1, RindeMJKg: 5}},
		FueraEnergia: 0.8, AlNacer: 0.5}}}
	s, err := Nuevo(cfg, []string{"mata", "sombra"})
	if err != nil {
		t.Fatal(err)
	}
	return s
}

func paso(s *Sistema, p *comun.Pizarra, horas float64) {
	desde := p.Instante
	p.Instante += int64(horas * 3600000)
	s.Seguir(p, desde, nil)
}

// Estar vivo gasta; caminar y pedir también.
func TestGasta(t *testing.T) {
	s := sistema(t)
	p := comun.Nueva(0)
	s.Nacer(p)
	p.Valores["ente:e:donde"], p.Valores["ente:e:come_en"] = 1, -1
	paso(s, p, 1) // 0.1 MJ
	p.Valores["ente:e:anduvo"], p.Valores["ente:e:pidio"] = 100, 1
	paso(s, p, 1) // 0.1 + 0.1 + 0.5
	if got, want := p.Valores["ente:e:energia"]*10, 5-0.8; math.Abs(got-want) > 1e-9 {
		t.Fatalf("energía %g MJ, quería %g", got, want)
	}
}

// Comer pasa reserva convertida, prefiere la primera reserva, y para en el tope.
func TestCome(t *testing.T) {
	s := sistema(t)
	p := comun.Nueva(0)
	s.Nacer(p)
	p.Valores["ente:e:donde"], p.Valores["ente:e:come_en"] = 0, 0
	p.Valores["cosa:mata:verde"], p.Valores["cosa:mata:seco"] = 0.2, 5
	paso(s, p, 1)
	if v := p.Valores["cosa:mata:verde"]; v != 0 {
		t.Fatalf("no comió primero el verde: quedan %g", v)
	}
	// Ya sin verde, come seco: le caben 10 − 6.8 MJ, que son 0.64 kg, menos que el bocado.
	paso(s, p, 1)
	if sc := p.Valores["cosa:mata:seco"]; math.Abs(sc-4.36) > 1e-9 {
		t.Fatalf("seco %g", sc)
	}
	if e := p.Valores["ente:e:energia"]; e != 1 {
		t.Fatalf("no llega al tope: %g", e)
	}
}

// Fuera queda resumido; en cero queda agotado.
func TestFueraYAgotado(t *testing.T) {
	s := sistema(t)
	p := comun.Nueva(0)
	s.Nacer(p)
	p.Valores["ente:e:donde"] = -1
	paso(s, p, 100)
	if e := p.Valores["ente:e:energia"]; e != 0.8 {
		t.Fatalf("fuera: %g", e)
	}
	p.Valores["ente:e:donde"], p.Valores["ente:e:come_en"] = 1, -1
	paso(s, p, 1000)
	if p.Valores["ente:e:energia"] != 0 || p.Valores["ente:e:agotado"] != 1 {
		t.Fatalf("no quedó agotado: %g", p.Valores["ente:e:energia"])
	}
}
