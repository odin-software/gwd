package notar

import "testing"

// No andar frío lo saca del resguardo cuando hay una cosa a la que le dé el sol, sin comparar
// su calor con el del cuerpo (m-0020): aunque la cosa al sol esté más fría que él, va a ella.
// Entre las cosas al sol, va a la más caliente; sin ninguna al sol, se queda en sin_sol.
func TestNoAndarFrioNoComparaCalores(t *testing.T) {
	c, l := base()
	c.Entes = c.Entes[:1]
	s, err := Nuevo(c, l, 1)
	if err != nil {
		t.Fatal(err)
	}
	hueco, losa, otra := l.Indice("hueco"), l.Indice("losa"), l.Indice("otra")
	empezar := func() {
		s.est = []Estado{{Donde: hueco, Calor: 20, Ante: Nadie, pide: -1, cedioAnte: Nadie, noPedir: []int64{-1, -1, -1}}}
	}
	casos := []struct {
		nombre     string
		sol, calor []float64
		quiere     int
	}{
		{"al sol más fría que el cuerpo", []float64{0, 1, 0}, []float64{19, 15, 25}, losa},
		{"la más caliente de las que tienen sol", []float64{0, 0.3, 1}, []float64{19, 18, 16}, losa},
		{"ninguna al sol", []float64{0, 0, 0}, []float64{19, 40, 40}, hueco},
		{"otra al sol", []float64{0, 0, 0.1}, []float64{19, 40, 5}, otra},
	}
	for _, cs := range casos {
		empezar()
		s.decidir(1, mundo{sol: cs.sol, calor: cs.calor, aire: 20})
		st := s.est[0]
		if st.Donde != cs.quiere {
			t.Errorf("%s: fue a %d, quería %d", cs.nombre, st.Donde, cs.quiere)
		}
		if got := s.entes[0].puntos[st.Manda].Tipo; got != TipoNoAndarFrio {
			t.Errorf("%s: manda %s", cs.nombre, got)
		}
	}
	// De noche manda resguardarse, con su propia palabra (sin nombre en la configuración, el tipo).
	empezar()
	s.decidir(1, mundo{solAltura: -10, sol: []float64{0, 1, 1}, calor: []float64{19, 30, 30}, aire: 20})
	if p := s.entes[0].puntos[s.est[0].Manda]; p.Tipo != TipoResguardarse || p.Palabra() != "resguardarse" || s.est[0].Donde != hueco {
		t.Errorf("de noche: manda %s (%s) en %d", p.Tipo, p.Palabra(), s.est[0].Donde)
	}
}
