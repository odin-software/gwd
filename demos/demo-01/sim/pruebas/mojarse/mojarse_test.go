package mojarse_test

// Los números del lugar del Demo 1 (config/mojarse.json) contra la tabla de
// vault/demos/demo-01-reglas-de-mojarse.md. Las comprobaciones de forma (el aguacero de tarde y
// de noche, sin clima, el charco) viven en motor/mojarse, con cosas inventadas.

import (
	"testing"

	"gwd/motor/mojarse"
	"gwd/motor/mundo"
)

func cargarCosa(t *testing.T, ruta string) mojarse.Config {
	t.Helper()
	var c mojarse.Config
	if err := mundo.LeerJSON(ruta, &c); err != nil {
		t.Fatal(err)
	}
	return c
}

// Los números del lugar dan los tiempos de la tabla de la regla (segunda parte).
func TestRitmosDelLugar(t *testing.T) {
	c := cargarCosa(t, "../../config/mojarse.json")
	empapar := func(lluvia float64) float64 {
		m, min := 0.0, 0.0
		for m < 1 {
			m = c.Paso(m, mojarse.Entradas{Lluvia: lluvia}, 0.1)
			min += 0.1
		}
		return min
	}
	secar := func(e mojarse.Entradas) float64 {
		return 60 / c.SecadoPorHora(e)
	}
	casos := []struct {
		que     string
		minutos float64
		lo, hi  float64
	}{
		{"empaparse con lluvia fuerte (20 mm/h)", empapar(20), 2, 3},
		{"empaparse con lluvia ligera (1 mm/h)", empapar(1), 8, 12},
		{"secarse con sol alto (70°, nubes 0.35, 12 km/h, 30 °C)", secar(mojarse.Entradas{SolAltura: 70, Nubes: 0.35, Viento: 12, Temperatura: 30}), 30, 45},
		{"secarse de día con el cielo cargado (50°, nubes 0.85, 12 km/h, 28 °C)", secar(mojarse.Entradas{SolAltura: 50, Nubes: 0.85, Viento: 12, Temperatura: 28}), 90, 120},
		{"secarse de noche (6.5 km/h, 25 °C)", secar(mojarse.Entradas{SolAltura: -30, Nubes: 0.4, Viento: 6.5, Temperatura: 25}), 180, 240},
	}
	for _, k := range casos {
		if k.minutos < k.lo || k.minutos > k.hi {
			t.Errorf("%s: %.0f minutos, la regla dice de %.0f a %.0f", k.que, k.minutos, k.lo, k.hi)
		}
	}
}
