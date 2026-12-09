package clima_test

// La regla 4, punto 4: lo que la temperatura de un día arrastra de lo que se corrió ayer.

import (
	"math"
	"testing"
	"time"

	"gwd/demo-01/sim/clima"
	"gwd/demo-01/sim/mundo"
)

// conArrastre arma el clima de una configuración con otro arrastre.
func conArrastre(t *testing.T, ruta string, arrastre float64) *clima.Clima {
	t.Helper()
	var cfg mundo.Config
	if err := mundo.LeerJSON(ruta, &cfg); err != nil {
		t.Fatal(err)
	}
	cfg.Clima.Temperatura.ArrastreDelDia = arrastre
	c, err := clima.Nuevo(cfg.Clima, cfg.Semilla)
	if err != nil {
		t.Fatal(err)
	}
	return c
}

// Con arrastre cero, cada día sale por su cuenta: lo mismo, bit por bit, que una configuración
// que no trae el número (como era antes de que existiera). Las huellas de mundo/ lo vigilan para
// Santo Domingo; esta prueba lo dice con la configuración inventada.
func TestArrastreCeroEsComoSinArrastre(t *testing.T) {
	m, err := mundo.Cargar(rutaInventado)
	if err != nil {
		t.Fatal(err)
	}
	if m.Clima.Config().Temperatura.ArrastreDelDia != 0 {
		t.Fatal("la configuración inventada ya trae arrastre")
	}
	cero := conArrastre(t, rutaInventado, 0)
	zona := m.Tiempo.Zona()
	for t0 := time.Date(2026, 1, 1, 0, 0, 0, 0, zona); t0.Year() == 2026; t0 = t0.Add(97 * time.Minute) {
		if !igual(m.Clima.Estado(t0), cero.Estado(t0)) {
			t.Fatalf("%v: con arrastre 0 sale distinto que sin el número", t0)
		}
	}
}

// Saltar es llegar (D-0020), también con arrastre: un clima pedido hacia adelante, otro saltando
// hacia atrás y entre años, y un tercero que va directo al último momento, dan lo mismo.
func TestArrastreSaltarEsLlegar(t *testing.T) {
	a := conArrastre(t, rutaSD, 0.65)
	b := conArrastre(t, rutaSD, 0.65)
	zona := time.UTC
	for _, y := range []int{2090, 1950, 2031, 2026, 1999} {
		b.Estado(time.Date(y, 3, 9, 12, 0, 0, 0, zona))
	}
	var momentos []time.Time
	for t0 := time.Date(2026, 2, 20, 0, 0, 0, 0, zona); t0.Before(time.Date(2026, 4, 10, 0, 0, 0, 0, zona)); t0 = t0.Add(53 * time.Minute) {
		momentos = append(momentos, t0)
	}
	adelante := make([]clima.Estado, len(momentos))
	for i, m := range momentos {
		adelante[i] = a.Estado(m)
	}
	for i := len(momentos) - 1; i >= 0; i -= 3 {
		if !igual(adelante[i], b.Estado(momentos[i])) {
			t.Fatalf("%v sale distinto según el orden en que se pide", momentos[i])
		}
	}
	c := conArrastre(t, rutaSD, 0.65)
	ultimo := len(momentos) - 1
	if !igual(adelante[ultimo], c.Estado(momentos[ultimo])) {
		t.Fatal("saltar directo a un día da otra cosa que llegar a él")
	}
}

// Con arrastre, lo que se corre un día se parece a lo de ayer con una correlación cercana al
// arrastre, y la dispersión de un día queda como sin arrastre. Se mira en tres tramos de 60 años,
// no en uno solo.
func TestArrastreDaRachas(t *testing.T) {
	const arrastre = 0.65
	cero := conArrastre(t, rutaSD, 0)
	con := conArrastre(t, rutaSD, arrastre)
	for _, desde := range []int{1900, 2100, 2400} {
		var x, x0 []float64
		for i := 0; i < 60*365; i++ {
			d := time.Date(desde, 1, 1+i, 0, 0, 0, 0, time.UTC)
			p := con.PlanDelDia(d.Year(), int(d.Month()), d.Day())
			q := cero.PlanDelDia(d.Year(), int(d.Month()), d.Day())
			x = append(x, p.DesvioTemp())
			x0 = append(x0, q.DesvioTemp())
		}
		if r := correlacion(x[:len(x)-1], x[1:]); math.Abs(r-arrastre) > 0.03 {
			t.Errorf("desde %d: correlación con ayer %.3f, esperada cerca de %.2f", desde, r, arrastre)
		}
		if s, s0 := desvio(x), desvio(x0); math.Abs(s/s0-1) > 0.05 {
			t.Errorf("desde %d: dispersión de un día %.3f con arrastre, %.3f sin él", desde, s, s0)
		}
		if r0 := correlacion(x0[:len(x0)-1], x0[1:]); math.Abs(r0) > 0.03 {
			t.Errorf("desde %d: sin arrastre, la correlación con ayer da %.3f", desde, r0)
		}
	}
}

// Un arrastre de 1 o más, o negativo, no se acepta.
func TestArrastreFueraDeRango(t *testing.T) {
	for _, a := range []float64{-0.1, 1, 1.5} {
		var cfg mundo.Config
		if err := mundo.LeerJSON(rutaSD, &cfg); err != nil {
			t.Fatal(err)
		}
		cfg.Clima.Temperatura.ArrastreDelDia = a
		if _, err := clima.Nuevo(cfg.Clima, cfg.Semilla); err == nil {
			t.Errorf("arrastre %v aceptado", a)
		}
	}
}

func media(x []float64) float64 {
	s := 0.0
	for _, v := range x {
		s += v
	}
	return s / float64(len(x))
}

func desvio(x []float64) float64 {
	m, s := media(x), 0.0
	for _, v := range x {
		s += (v - m) * (v - m)
	}
	return math.Sqrt(s / float64(len(x)))
}

func correlacion(x, y []float64) float64 {
	mx, my := media(x), media(y)
	var sxy, sxx, syy float64
	for i := range x {
		sxy += (x[i] - mx) * (y[i] - my)
		sxx += (x[i] - mx) * (x[i] - mx)
		syy += (y[i] - my) * (y[i] - my)
	}
	return sxy / math.Sqrt(sxx*syy)
}
