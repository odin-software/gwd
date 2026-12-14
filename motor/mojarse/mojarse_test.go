package mojarse_test

// Mojarse con dos cosas inventadas de motor/config/pruebas: una losa que se seca en minutos y un
// charco que tarda horas, con el mismo código.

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

const (
	rutaLosa   = "../config/pruebas/losa.json"
	rutaCharco = "../config/pruebas/charco.json"
)

// Con un aguacero fuerte a las 15:00 y sol después, la losa está seca antes de las 17:00.
func TestAguaceroDeTarde(t *testing.T) {
	zona := time.FixedZone("prueba", -4*3600)
	ag := time.Date(2026, 8, 15, 15, 0, 0, 0, zona)
	m, _ := mundoDePrueba(t, rutaLosa, ag)
	if v := mojado(m, ag.Add(30*time.Minute)); v < 0.99 {
		t.Errorf("al escampar debería estar empapada; está en %.2f", v)
	}
	if v := mojado(m, time.Date(2026, 8, 15, 17, 0, 0, 0, zona)); v != 0 {
		t.Errorf("a las 17:00 debería estar seca; está en %.2f", v)
	}
}

// Con el mismo aguacero a las 21:00, está seca antes de las 2:00 (y sigue mojada un rato).
func TestAguaceroDeNoche(t *testing.T) {
	zona := time.FixedZone("prueba", -4*3600)
	ag := time.Date(2026, 8, 15, 21, 0, 0, 0, zona)
	m, _ := mundoDePrueba(t, rutaLosa, ag)
	if v := mojado(m, time.Date(2026, 8, 15, 23, 0, 0, 0, zona)); v <= 0 {
		t.Errorf("a las 23:00 debería seguir algo mojada")
	}
	if v := mojado(m, time.Date(2026, 8, 16, 2, 0, 0, 0, zona)); v != 0 {
		t.Errorf("a las 2:00 debería estar seca; está en %.2f", v)
	}
}

// Sin clima en el mundo, mojarse sigue con lo que haya: nunca se moja, y nada se cae.
func TestSinClima(t *testing.T) {
	ti, _ := tiempo.Nuevo(tiempo.Config{Latitud: 18.47, Longitud: -69.87, HorasRespectoAUTC: -4})
	mo, err := mojarse.Nuevo(cargarCosa(t, rutaLosa))
	if err != nil {
		t.Fatal(err)
	}
	m := mundo.Nuevo("sin clima", ti, mo)
	if v := m.En(time.Date(2026, 8, 15, 15, 0, 0, 0, time.UTC).UnixMilli()).Valores["mojado"]; v != 0 {
		t.Errorf("sin lluvia en la pizarra, mojado debería ser 0; es %v", v)
	}
}

// Cambiar los ritmos de la losa por los de un charco (horas en vez de minutos) no pide tocar el
// código: con el mismo aguacero de las 15:00, el charco sigue mojado a las 17:00 y a medianoche.
func TestUnCharcoEnVezDeLaLosa(t *testing.T) {
	zona := time.FixedZone("prueba", -4*3600)
	ag := time.Date(2026, 8, 15, 15, 0, 0, 0, zona)
	m, _ := mundoDePrueba(t, rutaCharco, ag)
	if v := mojado(m, time.Date(2026, 8, 15, 17, 0, 0, 0, zona)); v < 0.3 {
		t.Errorf("el charco a las 17:00 debería seguir mojado; está en %.2f", v)
	}
	if v := mojado(m, time.Date(2026, 8, 16, 0, 0, 0, 0, zona)); v <= 0 {
		t.Errorf("el charco a medianoche debería seguir algo mojado")
	}
}
