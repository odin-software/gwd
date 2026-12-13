package crecer

import (
	"math"
	"testing"

	"gwd/motor/comun"
)

func sistema(t *testing.T) *Sistema {
	t.Helper()
	cfg := Config{Mojado: "mojado",
		Plantas: map[string]Planta{"pasto": {TopeKgM2: 0.3, CreceSiMojadoDe: 0.2, CreceGM2Dia: 2,
			SecaSiMojadoBajoDe: 0.05, ASecoDosTerciosDias: 12, SecoSeGastaDosTerciosDias: 366}},
		Matas: map[string]Mata{"m": {Planta: "pasto", AreaM2: 100}}}
	s, err := Nuevo(cfg, []string{"m", "piedra"})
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
		Matas: map[string]Mata{"otra": {Planta: "pasto", AreaM2: 1}}}
	if _, err := Nuevo(cfg, []string{"m"}); err == nil {
		t.Fatal("una mata que no está en el lugar se aceptó")
	}
}
