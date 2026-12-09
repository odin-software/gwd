package mojarse_test

// Mojarse con el charco de motor/config/pruebas: otros ritmos, sin tocar el código. Las
// comprobaciones con el lugar del Demo 1 viven en su demo (demos/demo-01/sim/pruebas/mojarse).

import (
	"testing"
	"time"

	"gwd/motor/comun"
	"gwd/motor/mojarse"
	"gwd/motor/mundo"
	"gwd/motor/tiempo"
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
