package notar

import (
	"testing"

	"gwd/motor/lugar"
)

// D-0049: entre sitios que valen lo mismo gana el más cercano, y si ese está lleno se prueba el
// siguiente igual con cupo; solo se pide cuando ninguno igual tiene.
//
// El lugar: una casa caliente (donde duermen todos) y tres sitios igual de frescos. En el archivo
// van del más lejano al más cercano, para que el orden del lugar no decida por casualidad.
func desempate(t *testing.T, nEntes int, mas ...lugar.Cosa) (*Sistema, map[string]int) {
	t.Helper()
	l := &lugar.Lugar{Cosas: []lugar.Cosa{
		{Nombre: "casa", Caben: 4, Posicion: [3]float64{0, 0, 0}},
		{Nombre: "lejos", Caben: 1, Posicion: [3]float64{10, 0, 0}},
		{Nombre: "media", Caben: 1, Posicion: [3]float64{0, -5, 0}},
		{Nombre: "cerca", Caben: 1, Posicion: [3]float64{2, 0, 0}},
	}}
	l.Cosas = append(l.Cosas, mas...)
	nombres := []string{"uno", "dos", "tres", "cuatro"}
	var entes []Ente
	for _, n := range nombres[:nEntes] {
		entes = append(entes, Ente{Nombre: n, Tamano: 1, CuerpoDosTerciosMinutos: 5,
			Hace: Hace{AlSol: "a", Resguardado: "b", Pide: "c", Fuera: "d"},
			Lista: []Punto{
				{Tipo: TipoResguardarse, Sitio: "casa", Cuando: []Condicion{deNoche()}},
				{Tipo: TipoNoPasarseDeCalor, EmpiezaA: 40, BajaHasta: 35},
				{Tipo: TipoLoDemas, AGusto: [2]float64{30, 35}},
			}})
	}
	s, err := Nuevo(Config{PasoSegundos: 10, ReinicioHora: 3, Entes: entes}, l, 1)
	if err != nil {
		t.Fatal(err)
	}
	idx := map[string]int{}
	for _, c := range l.Cosas {
		idx[c.Nombre] = l.Indice(c.Nombre)
	}
	// uno tiene calor; los demás están a gusto y se quedan donde estén (lo_demas sin salidas).
	s.est = nil
	for i := range entes {
		st := Estado{Donde: idx["casa"], Calor: 32, Ante: Nadie, pide: -1, cedioAnte: Nadie, noPedir: make([]int64, len(l.Cosas))}
		for c := range st.noPedir {
			st.noPedir[c] = -1
		}
		if i == 0 {
			st.Calor, st.caliente = 41, true
		}
		s.est = append(s.est, st)
	}
	return s, idx
}

// De día, la casa a 30 y los tres sitios a 20.
var mundoDesempate = mundo{solAltura: 30, aire: 25, sol: []float64{0, 0, 0, 0}, calor: []float64{30, 20, 20, 20}}

func TestDesempateGanaElMasCercano(t *testing.T) {
	s, idx := desempate(t, 1)
	s.decidir(1, mundoDesempate)
	if st := s.est[0]; st.Donde != idx["cerca"] || st.pide >= 0 {
		t.Errorf("fue a %d (pide %d), quería cerca (%d)", st.Donde, st.pide, idx["cerca"])
	}
}

func TestDesempateSeQuedaDondeEsta(t *testing.T) {
	s, idx := desempate(t, 1)
	s.est[0].Donde = idx["media"]
	s.decidir(1, mundoDesempate)
	if st := s.est[0]; st.Donde != idx["media"] {
		t.Errorf("se mudó a %d estando en media, que vale lo mismo", st.Donde)
	}
}

func TestDesempateLlenoVaAOtroIgualSinPedir(t *testing.T) {
	s, idx := desempate(t, 2)
	s.est[1].Donde = idx["cerca"]
	s.decidir(1, mundoDesempate)
	if st := s.est[0]; st.Donde != idx["media"] || st.pide >= 0 || st.Pidio {
		t.Errorf("fue a %d (pide %d), quería media (%d), la siguiente más cercana con cupo", st.Donde, st.pide, idx["media"])
	}
	if s.est[1].Donde != idx["cerca"] {
		t.Errorf("dos se movió de cerca a %d", s.est[1].Donde)
	}
}

func TestDesempateTodosLlenosPide(t *testing.T) {
	s, idx := desempate(t, 4)
	s.est[1].Donde, s.est[2].Donde, s.est[3].Donde = idx["cerca"], idx["media"], idx["lejos"]
	s.decidir(1, mundoDesempate)
	if st := s.est[0]; st.Donde != idx["casa"] || st.pide != idx["cerca"] || !st.Pidio {
		t.Errorf("está en %d y pide %d (pidió %v); quería que pidiera cerca (%d) desde la casa", st.Donde, st.pide, st.Pidio, idx["cerca"])
	}
}

// Fuera no hay cercanía: entre iguales queda el orden del lugar.
func TestDesempateFueraUsaElOrdenDelLugar(t *testing.T) {
	s, idx := desempate(t, 1)
	s.est[0].Donde = Fuera
	s.decidir(1, mundoDesempate)
	if st := s.est[0]; st.Donde != idx["lejos"] {
		t.Errorf("desde fuera fue a %d, quería lejos (%d), la primera igual del lugar", st.Donde, idx["lejos"])
	}
}

// El que cede un sitio en este paso queda sin dónde, pero la cercanía se mide desde el sitio que
// perdió, no con el orden del lugar: dos, sacado de cerca, va a media (a 5.4 m), no a lejos (a 8 m).
func TestDesempateElQueCedeMideDesdeElSitioQuePerdio(t *testing.T) {
	s, idx := desempate(t, 2)
	s.entes[0].Tamano = 2 // uno es más grande: gana el pedido
	s.est[1].Donde, s.est[1].Calor, s.est[1].caliente = idx["cerca"], 41, true
	s.est[0].pide, s.est[0].pideAnte, s.est[0].pideDesde = idx["cerca"], 1, 0
	s.decidir(1, mundoDesempate)
	if s.est[0].Donde != idx["cerca"] {
		t.Fatalf("uno no se quedó con cerca: está en %d", s.est[0].Donde)
	}
	if st := s.est[1]; st.Donde != idx["media"] {
		t.Errorf("dos, que cedió cerca, fue a %d; quería media (%d), la más cercana a cerca", st.Donde, idx["media"])
	}
}

// Si otro sitio igual está a la misma distancia (0 m, en el mismo punto) y va antes en el lugar,
// el ente se queda donde está.
func TestDesempateDondeEstaGanaAOtroEnElMismoPunto(t *testing.T) {
	s, idx := desempate(t, 1, lugar.Cosa{Nombre: "gemela", Caben: 1, Posicion: [3]float64{10, 0, 0}})
	s.est[0].Donde = idx["gemela"]
	s.decidir(1, mundo{solAltura: 30, aire: 25, sol: make([]float64, 5), calor: []float64{30, 20, 20, 20, 20}})
	if st := s.est[0]; st.Donde != idx["gemela"] {
		t.Errorf("se mudó a %d estando en gemela, que vale lo mismo y está en el mismo punto que lejos", st.Donde)
	}
}
