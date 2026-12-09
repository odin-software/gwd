package clima_test

// Lo que comparten las pruebas del clima con los números de Tucson, que viven en este demo
// (A-0002). Las del mundo inventado están en motor/clima; las de Santo Domingo, en el Demo 1.

import (
	"testing"

	"gwd/motor/clima"
	"gwd/motor/mundo"
	"gwd/motor/tiempo"
)

const rutaTucson = "../../config/tucson.json"

// cargar arma el tiempo y el clima de un archivo de mundo, como los arma cada demo.
func cargar(t *testing.T, ruta string) (*tiempo.Sistema, *clima.Clima) {
	t.Helper()
	var cfg mundo.Config
	if err := mundo.LeerJSON(ruta, &cfg); err != nil {
		t.Fatal(err)
	}
	ti, err := tiempo.Nuevo(cfg.Tiempo)
	if err != nil {
		t.Fatal(err)
	}
	c, err := clima.Nuevo(cfg.Clima, cfg.Semilla)
	if err != nil {
		t.Fatal(err)
	}
	return ti, c
}

// igual compara dos estados del clima bit por bit.
func igual(a, b clima.Estado) bool {
	if a.Lluvia != b.Lluvia || a.Nubes != b.Nubes || a.Temperatura != b.Temperatura ||
		a.VientoFuerza != b.VientoFuerza || a.VientoRumbo != b.VientoRumbo || a.Rayos != b.Rayos ||
		len(a.LluviaCerca) != len(b.LluviaCerca) {
		return false
	}
	for i := range a.LluviaCerca {
		if a.LluviaCerca[i] != b.LluviaCerca[i] {
			return false
		}
	}
	return true
}
