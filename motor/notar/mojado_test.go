package notar

import (
	"testing"

	"gwd/motor/comun"
	"gwd/motor/lugar"
)

// D-0052: una cosa que solo se come con poca agua no le sirve a ningún punto comer mientras su
// mojado esté en el umbral o más. Un ganso con hambre come del barro, que tiene más, cuando está
// seco; inundado, come del pasto; si el barro se inunda con él comiendo ahí, deja de comer ahí
// en el paso siguiente; y sin pasto, con el barro inundado, se va.
func TestSeComeConPocaAgua(t *testing.T) {
	umbral := 0.5
	l := &lugar.Lugar{Cosas: []lugar.Cosa{
		{Nombre: "orilla", Caben: 4, Posicion: [3]float64{0, 0, 0}},
		{Nombre: "pasto", Caben: 2, Posicion: [3]float64{5, 0, 0}},
		{Nombre: "barro", Caben: 2, Posicion: [3]float64{9, 0, 0}, SeComeConMojadoBajoDe: &umbral},
	}}
	cfg := Config{Manera: ManeraSeguir, PasoSegundos: 600, Entes: []Ente{{
		Nombre: "ganso", Tamano: 2, CuerpoDosTerciosMinutos: 20,
		Hace: Hace{AlSol: "a", Resguardado: "b", Pide: "c", Fuera: "d", Come: "e", Visita: "f"},
		Lista: []Punto{
			{Tipo: TipoResguardarse, Sitio: "orilla", Cuando: []Condicion{deNoche()}},
			{Tipo: TipoComer, EnergiaBajoDe: 0.99, Hasta: 1, Come: []string{"verde"}, MinimoKg: 0.2},
			{Tipo: TipoIrse, EnergiaBajoDe: 0.5, VisitaDias: [2]float64{10, 20}, LlegaA: "orilla"},
			{Tipo: TipoLoDemas},
		},
	}}}
	s, err := Nuevo(cfg, l, 1)
	if err != nil {
		t.Fatal(err)
	}
	if n := s.Necesita(); len(n) != 1 || n[0] != "cosa:barro:mojado" {
		t.Fatalf("necesita %v", n)
	}
	orilla, pasto, barro := l.Indice("orilla"), l.Indice("pasto"), l.Indice("barro")
	s.est = []Estado{s.estadoInicial(0, orilla, 30)}
	paso := int64(0)
	ver := func(energia, kgPasto, mojado float64) Estado {
		t.Helper()
		p := comun.Nueva(0)
		p.Valores["sol_altura"] = 30
		p.Valores["ente:ganso:energia"] = energia
		p.Valores["cosa:pasto:verde"] = kgPasto
		p.Valores["cosa:barro:verde"] = 30
		p.Valores["cosa:barro:mojado"] = mojado
		paso++
		s.decidir(paso, s.notar(p))
		return s.est[0]
	}
	if st := ver(0.8, 5, 0.9); st.Donde != pasto || st.ComeEn != pasto {
		t.Fatalf("con el barro inundado: está en %d y come en %d; quería el pasto (%d)", st.Donde, st.ComeEn, pasto)
	}
	// Comiendo pasto se queda donde está (le sirve con la misma reserva); desde la orilla, va al
	// que tiene más.
	if st := ver(0.8, 5, 0.3); st.Donde != pasto {
		t.Fatalf("comiendo pasto se mudó a %d con el barro seco", st.Donde)
	}
	s.est = []Estado{s.estadoInicial(0, orilla, 30)}
	if st := ver(0.8, 5, 0.3); st.Donde != barro || st.ComeEn != barro {
		t.Fatalf("con el barro seco: está en %d y come en %d; quería el barro (%d), que tiene más", st.Donde, st.ComeEn, barro)
	}
	// Justo en el umbral ya está inundado.
	if st := ver(0.8, 5, umbral); st.ComeEn == barro || st.Donde != pasto {
		t.Fatalf("el barro se inundó con él comiendo: está en %d y come en %d; quería el pasto (%d)", st.Donde, st.ComeEn, pasto)
	}
	// Sin pasto y con el barro inundado no hay nada que le sirva: se va.
	if st := ver(0.4, 0, 0.9); st.Donde != Fuera || !st.resumido {
		t.Fatalf("sin pasto y con el barro inundado: está en %d (resumido %v); quería que se fuera", st.Donde, st.resumido)
	}
}

// Sin el número, el mojado no cuenta: la cosa se come empapada, como siempre, y notar no
// necesita nada.
func TestSinUmbralElMojadoNoCuenta(t *testing.T) {
	c, l := base()
	s, err := Nuevo(c, l, 1)
	if err != nil {
		t.Fatal(err)
	}
	if n := s.Necesita(); len(n) != 0 {
		t.Fatalf("necesita %v", n)
	}
	if w := s.notar(comun.Nueva(0)); w.mojado != nil {
		t.Fatalf("lee mojado sin que nadie lo pida: %v", w.mojado)
	}
}
