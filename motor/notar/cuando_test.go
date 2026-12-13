package notar

import (
	"strings"
	"testing"
)

func deNoche() Condicion {
	cero := 0.0
	return Condicion{Dato: DatoSolAltura, MenosDe: &cero}
}

// Cuándo se resguarda es una lista de condiciones del cielo (m-0034): se revisa estricta.
func TestValidarCuando(t *testing.T) {
	cero, cincuenta := 0.0, 50.0
	casos := map[string][]Condicion{
		"al menos una condición": nil,
		"no existe":              {{Dato: "temperatura", MasDe: &cero}},
		"uno de los dos":         {{Dato: DatoSolAltura}},
		"uno de los dos (ambos)": {{Dato: DatoSolAltura, MenosDe: &cero, MasDe: &cincuenta}},
	}
	for nombre, cuando := range casos {
		c, l := base()
		c.Entes[0].Lista[0].Cuando = cuando
		quiere := strings.TrimSuffix(nombre, " (ambos)")
		if err := c.Validar(l); err == nil || !strings.Contains(err.Error(), quiere) {
			t.Errorf("%s: esperaba un error con %q, dio %v", nombre, quiere, err)
		}
	}
	// En la manera repaso, el primer punto necesita una condición de noche: el sol alto solo no.
	c, l := base()
	c.Entes[0].Lista[0].Cuando = []Condicion{{Dato: DatoSolAltura, MasDe: &cincuenta}}
	if err := c.Validar(l); err == nil || !strings.Contains(err.Error(), "condición de noche") {
		t.Errorf("sin condición de noche: %v", err)
	}
	// En la manera seguir no hace falta: el ganso del Demo 3 podría no tener noche.
	c.Manera = ManeraSeguir
	if err := c.Validar(l); err != nil {
		t.Errorf("seguir, sin condición de noche: %v", err)
	}
	// cuando va solo en resguardarse.
	c, l = base()
	c.Entes[0].Lista[1].Cuando = []Condicion{deNoche()}
	if err := c.Validar(l); err == nil || !strings.Contains(err.Error(), "solo en resguardarse") {
		t.Errorf("cuando en otro punto: %v", err)
	}
	// NocheBajoDe da la más alta de las condiciones de noche.
	menosDos := -2.0
	e := Ente{Lista: []Punto{{Tipo: TipoResguardarse, Cuando: []Condicion{
		{Dato: DatoSolAltura, MenosDe: &menosDos}, deNoche(), {Dato: DatoLluvia, MasDe: &cero}}}}}
	if b, ok := e.NocheBajoDe(); !ok || b != 0 {
		t.Errorf("NocheBajoDe: %v %v", b, ok)
	}
}

// Basta una condición cumplida, sin igualdad.
func TestCumple(t *testing.T) {
	cero, cincuenta := 0.0, 50.0
	noche := Condicion{Dato: DatoSolAltura, MenosDe: &cero}
	alto := Condicion{Dato: DatoSolAltura, MasDe: &cincuenta}
	lluvia := Condicion{Dato: DatoLluvia, MasDe: &cero}
	ganso := []Condicion{noche, alto}
	casos := []struct {
		sol, lluvia float64
		cs          []Condicion
		quiere      bool
	}{
		{-5, 0, ganso, true},
		{0, 0, ganso, false},
		{30, 3, ganso, false},
		{50, 0, ganso, false},
		{50.1, 0, ganso, true},
		{30, 0.1, []Condicion{noche, lluvia}, true},
		{30, 0, []Condicion{noche, lluvia}, false},
	}
	for _, cs := range casos {
		if got := (mundo{solAltura: cs.sol, lluvia: cs.lluvia}).cumple(cs.cs); got != cs.quiere {
			t.Errorf("sol %v lluvia %v: %v, quería %v", cs.sol, cs.lluvia, got, cs.quiere)
		}
	}
}
