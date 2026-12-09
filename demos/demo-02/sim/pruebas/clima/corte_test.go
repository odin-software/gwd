package clima_test

// La regla 4, punto 5: lo que corta un aguacero depende de la hora a la que empieza (D-0030).

import (
	"testing"
	"time"

	"gwd/motor/clima"
	"gwd/motor/mundo"
)

// conCortePorHora arma el clima de una configuración con otra curva del corte por hora; nil la
// quita. La función recibe la hora y da el número de esa hora, el mismo en todas las épocas.
func conCortePorHora(t *testing.T, ruta string, curva func(h int) float64) *clima.Clima {
	t.Helper()
	var cfg mundo.Config
	if err := mundo.LeerJSON(ruta, &cfg); err != nil {
		t.Fatal(err)
	}
	cfg.Clima.Temperatura.AguaceroPorHora = nil
	if curva != nil {
		cfg.Clima.Temperatura.AguaceroPorHora = map[string][]float64{}
		for _, e := range cfg.Clima.Epocas {
			xs := make([]float64, 24)
			for h := range xs {
				xs[h] = curva(h)
			}
			cfg.Clima.Temperatura.AguaceroPorHora[e.Nombre] = xs
		}
	}
	c, err := clima.Nuevo(cfg.Clima, cfg.Semilla)
	if err != nil {
		t.Fatal(err)
	}
	return c
}

// Con el corte igual a 1 a toda hora, el clima es el mismo, bit por bit, que sin la curva (como
// era antes de que existiera), con Tucson
// (el mundo inventado lo prueba en motor/clima; Santo Domingo, en el Demo 1).
func TestCorteParejoEsComoSinCurva(t *testing.T) {
	for _, ruta := range []string{rutaTucson} {
		sin := conCortePorHora(t, ruta, nil)
		uno := conCortePorHora(t, ruta, func(int) float64 { return 1 })
		for t0 := time.Date(2026, 1, 1, 0, 0, 0, 0, time.UTC); t0.Year() == 2026; t0 = t0.Add(41 * time.Minute) {
			if !igual(sin.Estado(t0), uno.Estado(t0)) {
				t.Fatalf("%s, %v: con el corte en 1 sale distinto que sin la curva", ruta, t0)
			}
		}
	}
}

// Saltar es llegar (D-0020), también con la curva: pedido hacia adelante, saltando hacia atrás y
// entre años, o directo al último momento, da lo mismo.
func TestCorteSaltarEsLlegar(t *testing.T) {
	curva := func(h int) float64 { return float64(h%7) / 4 }
	a := conCortePorHora(t, rutaTucson, curva)
	b := conCortePorHora(t, rutaTucson, curva)
	zona := time.UTC
	for _, y := range []int{2090, 1950, 2031, 2026, 1999} {
		b.Estado(time.Date(y, 8, 9, 15, 0, 0, 0, zona))
	}
	var momentos []time.Time
	for t0 := time.Date(2026, 7, 10, 0, 0, 0, 0, zona); t0.Before(time.Date(2026, 9, 10, 0, 0, 0, 0, zona)); t0 = t0.Add(53 * time.Minute) {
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
	c := conCortePorHora(t, rutaTucson, curva)
	ultimo := len(momentos) - 1
	if !igual(adelante[ultimo], c.Estado(momentos[ultimo])) {
		t.Fatal("saltar directo a un día da otra cosa que llegar a él")
	}
}
