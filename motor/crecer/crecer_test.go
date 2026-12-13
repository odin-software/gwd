package crecer

import (
	"math"
	"strings"
	"testing"

	"gwd/motor/comun"
	"gwd/motor/lugar"
)

// lugarDe arma un lugar con una mata m de area metros cuadrados y una piedra.
func lugarDe(area float64) *lugar.Lugar {
	return &lugar.Lugar{Cosas: []lugar.Cosa{
		{Nombre: "m", Caben: 1, Clase: "mata", Area: area},
		{Nombre: "piedra", Caben: 1},
	}}
}

func sistema(t *testing.T) *Sistema {
	t.Helper()
	cfg := Config{Mojado: "mojado",
		Plantas: map[string]Planta{"pasto": {TopeKgM2: 0.3, CreceSiMojadoDe: 0.2, CreceGM2Dia: 2,
			SecaSiMojadoBajoDe: 0.05, ASecoDosTerciosDias: 12, SecoSeGastaDosTerciosDias: 366}},
		Matas: map[string]Mata{"m": {Planta: "pasto"}}}
	s, err := Nuevo(cfg, lugarDe(100))
	if err != nil {
		t.Fatal(err)
	}
	return s
}

func dias(s *Sistema, p *comun.Pizarra, mojado float64, n int) {
	for i := 0; i < n; i++ {
		p.Valores["cosa:m:mojado"] = mojado
		desde := p.Instante
		p.Instante += 86400000
		s.Seguir(p, desde, nil)
	}
}

// Regla 1: con agua sube cada vez más despacio hacia el tope; vacía, sube crece_g_m2_dia.
func TestCrece(t *testing.T) {
	s := sistema(t)
	p := comun.Nueva(0)
	p.Valores["cosa:m:verde"], p.Valores["cosa:m:seco"] = 0, 0
	dias(s, p, 1, 1)
	if v := p.Valores["cosa:m:verde"]; math.Abs(v-0.2) > 0.001 {
		t.Fatalf("el primer día creció %g kg, y son 2 g/m² en 100 m²", v)
	}
	dias(s, p, 1, 3000)
	if v := p.Valores["cosa:m:verde"]; v > 30 || v < 29.9 {
		t.Fatalf("no llega al tope de 30 kg: %g", v)
	}
	// Entre los dos márgenes no pasa nada.
	dias(s, p, 0.1, 10)
	if v := p.Valores["cosa:m:verde"]; v > 30 || v < 29.9 {
		t.Fatalf("entre márgenes cambió: %g", v)
	}
}

// Sin agua, lo verde pasa a seco (dos tercios en 12 días) y lo seco se gasta solo.
func TestSeSeca(t *testing.T) {
	s := sistema(t)
	p := comun.Nueva(0)
	p.Valores["cosa:m:verde"], p.Valores["cosa:m:seco"] = 30, 0
	dias(s, p, 0, 12)
	v, sc := p.Valores["cosa:m:verde"], p.Valores["cosa:m:seco"]
	if math.Abs(v-10) > 0.01 {
		t.Fatalf("en 12 días quedan %g kg de verde, y tienen que quedar 10", v)
	}
	if sc >= 20 || sc < 19 {
		t.Fatalf("seco %g: pasa lo verde menos lo que se gasta", sc)
	}
}

func TestNoSeConfundeDeMata(t *testing.T) {
	cfg := Config{Mojado: "mojado", Plantas: map[string]Planta{"pasto": {TopeKgM2: 1}},
		Matas: map[string]Mata{"otra": {Planta: "pasto"}}}
	if _, err := Nuevo(cfg, lugarDe(1)); err == nil {
		t.Fatal("una mata que no está en el lugar se aceptó")
	}
}

// El tope sale del área del lugar por los kilos por metro de la planta (m-0033), y una mata sin
// área en el lugar no se acepta.
func TestElTopeSaleDelLugar(t *testing.T) {
	cfg := Config{Mojado: "mojado", Plantas: map[string]Planta{"pasto": {TopeKgM2: 0.3}},
		Matas: map[string]Mata{"m": {Planta: "pasto"}}}
	s, err := Nuevo(cfg, lugarDe(95))
	if err != nil {
		t.Fatal(err)
	}
	kg, area := 0.3, 95.0
	if tope := s.Tope("m"); tope != float64(kg*area) {
		t.Fatalf("el tope es %g kg, y son 0.3 kg/m² en 95 m²", tope)
	}
	if _, err := Nuevo(cfg, lugarDe(0)); err == nil || !strings.Contains(err.Error(), "area") {
		t.Fatalf("una mata sin área se aceptó (%v)", err)
	}
}
