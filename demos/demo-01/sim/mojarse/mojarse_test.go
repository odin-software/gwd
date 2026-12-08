package mojarse_test

// Las comprobaciones de "Cómo se comprueba" en vault/demos/demo-01-reglas-de-mojarse.md.

import (
	"testing"
	"time"

	"gwd/demo-01/sim/comun"
	"gwd/demo-01/sim/mojarse"
	"gwd/demo-01/sim/mundo"
	"gwd/demo-01/sim/tiempo"
)

// cieloDePrueba es un sistema de mentira que deja lo mismo que el clima: un aguacero fuerte de
// media hora y, fuera de él, sol con pocas nubes, 30 °C de día y 26 de noche, viento de 10 km/h.
// Mojarse lo lee sin saber que no es el clima de verdad.
type cieloDePrueba struct{ desde, hasta time.Time }

func (c cieloDePrueba) Nombre() string { return "cielo de prueba" }
func (c cieloDePrueba) Lee() []string  { return []string{"momento"} }
func (c cieloDePrueba) Deja() []string {
	return []string{"lluvia", "nubes", "temperatura", "viento_fuerza"}
}
func (c cieloDePrueba) Escribir(p *comun.Pizarra, _ comun.Pasado) {
	m := p.Momento
	p.Valores["lluvia"] = 0
	if !m.Before(c.desde) && m.Before(c.hasta) {
		p.Valores["lluvia"] = 20
	}
	p.Valores["nubes"] = 0.3
	p.Valores["temperatura"] = 26
	if h := m.Hour(); h >= 8 && h < 18 {
		p.Valores["temperatura"] = 30
	}
	p.Valores["viento_fuerza"] = 10
}

func cargarCosa(t *testing.T, ruta string) mojarse.Config {
	t.Helper()
	var c mojarse.Config
	if err := mundo.LeerJSON(ruta, &c); err != nil {
		t.Fatal(err)
	}
	return c
}

func mundoDePrueba(t *testing.T, cosa string, aguacero time.Time) (*mundo.Mundo, *time.Location) {
	t.Helper()
	ti, err := tiempo.Nuevo(tiempo.Config{Latitud: 18.4733, Longitud: -69.8706, HorasRespectoAUTC: -4})
	if err != nil {
		t.Fatal(err)
	}
	mo, err := mojarse.Nuevo(cargarCosa(t, cosa))
	if err != nil {
		t.Fatal(err)
	}
	cielo := cieloDePrueba{desde: aguacero, hasta: aguacero.Add(30 * time.Minute)}
	return mundo.Nuevo("prueba", ti, cielo, mo), ti.Zona()
}

func mojado(m *mundo.Mundo, t time.Time) float64 {
	return m.En(t.UnixMilli()).Valores["mojado"]
}

// Con un aguacero fuerte a las 15:00 y sol después, el lugar está seco antes de las 17:00.
func TestAguaceroDeTarde(t *testing.T) {
	zona := time.FixedZone("SD", -4*3600)
	ag := time.Date(2026, 8, 15, 15, 0, 0, 0, zona)
	m, _ := mundoDePrueba(t, "../config/lugar.json", ag)
	if v := mojado(m, ag.Add(30*time.Minute)); v < 0.99 {
		t.Errorf("al escampar debería estar empapado; está en %.2f", v)
	}
	if v := mojado(m, time.Date(2026, 8, 15, 17, 0, 0, 0, zona)); v != 0 {
		t.Errorf("a las 17:00 debería estar seco; está en %.2f", v)
	}
}

// Con el mismo aguacero a las 21:00, está seco antes de las 2:00 (y sigue mojado un rato).
func TestAguaceroDeNoche(t *testing.T) {
	zona := time.FixedZone("SD", -4*3600)
	ag := time.Date(2026, 8, 15, 21, 0, 0, 0, zona)
	m, _ := mundoDePrueba(t, "../config/lugar.json", ag)
	if v := mojado(m, time.Date(2026, 8, 15, 23, 0, 0, 0, zona)); v <= 0 {
		t.Errorf("a las 23:00 debería seguir algo mojado")
	}
	if v := mojado(m, time.Date(2026, 8, 16, 2, 0, 0, 0, zona)); v != 0 {
		t.Errorf("a las 2:00 debería estar seco; está en %.2f", v)
	}
}

// Cambiar los ritmos del lugar por los de un charco (horas en vez de minutos) no pide tocar el
// código: con el mismo aguacero de las 15:00, el charco sigue mojado a las 17:00 y a medianoche.
func TestUnCharcoEnVezDelLugar(t *testing.T) {
	zona := time.FixedZone("SD", -4*3600)
	ag := time.Date(2026, 8, 15, 15, 0, 0, 0, zona)
	m, _ := mundoDePrueba(t, "../config/pruebas/charco.json", ag)
	if v := mojado(m, time.Date(2026, 8, 15, 17, 0, 0, 0, zona)); v < 0.3 {
		t.Errorf("el charco a las 17:00 debería seguir mojado; está en %.2f", v)
	}
	if v := mojado(m, time.Date(2026, 8, 16, 0, 0, 0, 0, zona)); v <= 0 {
		t.Errorf("el charco a medianoche debería seguir algo mojado")
	}
}

// Los números del lugar dan los tiempos de la tabla de la regla (segunda parte).
func TestRitmosDelLugar(t *testing.T) {
	c := cargarCosa(t, "../config/lugar.json")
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

// Sin clima en el mundo, mojarse sigue con lo que haya: nunca se moja, y nada se cae.
func TestSinClima(t *testing.T) {
	ti, _ := tiempo.Nuevo(tiempo.Config{Latitud: 18.47, Longitud: -69.87, HorasRespectoAUTC: -4})
	mo, err := mojarse.Nuevo(cargarCosa(t, "../config/lugar.json"))
	if err != nil {
		t.Fatal(err)
	}
	m := mundo.Nuevo("sin clima", ti, mo)
	if v := m.En(time.Date(2026, 8, 15, 15, 0, 0, 0, time.UTC).UnixMilli()).Valores["mojado"]; v != 0 {
		t.Errorf("sin lluvia en la pizarra, mojado debería ser 0; es %v", v)
	}
}
