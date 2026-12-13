package lugar

import (
	"encoding/json"
	"testing"
)

// El bloque cielo pasa entero sin revisar: un dato nuevo dentro no rompe la lectura (m-0031).
func TestCieloPasaSinRevisar(t *testing.T) {
	var l Lugar
	if err := json.Unmarshal([]byte(`{"cielo":{"brillo":20.7,"otro":[1,2]},"cosas":[{"nombre":"a","caben":1,"mira":0,"inclinacion":0}]}`), &l); err != nil {
		t.Fatal(err)
	}
	if err := l.Validar(); err != nil {
		t.Fatal(err)
	}
	var c struct{ Brillo float64 }
	if err := json.Unmarshal(l.Cielo, &c); err != nil || c.Brillo != 20.7 {
		t.Fatalf("cielo: %s (%v)", l.Cielo, err)
	}
}
