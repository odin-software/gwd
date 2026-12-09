package clima_test

// La regla 4, punto 4: lo que la temperatura de un día arrastra de lo que se corrió ayer.

import (
	"testing"
	"time"

	"gwd/motor/clima"
	"gwd/motor/mundo"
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
// que no trae el número (como era antes de que existiera). Las huellas del Demo 1 lo vigilan para
// Santo Domingo; esta prueba lo dice con la configuración inventada.
func TestArrastreCeroEsComoSinArrastre(t *testing.T) {
	ti, c := cargar(t, rutaInventado)
	if c.Config().Temperatura.ArrastreDelDia != 0 {
		t.Fatal("la configuración inventada ya trae arrastre")
	}
	cero := conArrastre(t, rutaInventado, 0)
	zona := ti.Zona()
	for t0 := time.Date(2026, 1, 1, 0, 0, 0, 0, zona); t0.Year() == 2026; t0 = t0.Add(97 * time.Minute) {
		if !igual(c.Estado(t0), cero.Estado(t0)) {
			t.Fatalf("%v: con arrastre 0 sale distinto que sin el número", t0)
		}
	}
}
