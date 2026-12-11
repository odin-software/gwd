package clima_test

// Regla 4, punto 4: el desvío del día puede venir por época (m-0023, D-0030 escalón 2).

import (
	"encoding/json"
	"os"
	"strings"
	"testing"
	"time"

	"gwd/motor/clima"
	"gwd/motor/mundo"
)

// conDesvio arma el clima del mundo inventado con otro desvio_del_dia, escrito como en el JSON,
// y con otro arrastre.
func conDesvio(t *testing.T, desvio string, arrastre float64) (*clima.Clima, error) {
	t.Helper()
	b, err := os.ReadFile(rutaInventado)
	if err != nil {
		t.Fatal(err)
	}
	var cfg mundo.Config
	if err := json.Unmarshal(b, &cfg); err != nil {
		t.Fatal(err)
	}
	if err := json.Unmarshal([]byte(desvio), &cfg.Clima.Temperatura.DesvioDelDia); err != nil {
		t.Fatal(err)
	}
	cfg.Clima.Temperatura.ArrastreDelDia = arrastre
	return clima.Nuevo(cfg.Clima, cfg.Semilla)
}

func debe(t *testing.T, desvio string, arrastre float64) *clima.Clima {
	t.Helper()
	c, err := conDesvio(t, desvio, arrastre)
	if err != nil {
		t.Fatal(err)
	}
	return c
}

// Se lee el número solo y la tabla, y se vuelven a escribir igual.
func TestDesvioDelDiaSeLee(t *testing.T) {
	var n clima.NumeroPorEpoca
	if err := json.Unmarshal([]byte(" 3.5 "), &n); err != nil || n.PorEpoca != nil || n.De("x") != 3.5 {
		t.Fatalf("un número: %+v, %v", n, err)
	}
	if err := json.Unmarshal([]byte(`{"invierno": 6, "verano": 4}`), &n); err != nil || n.De("invierno") != 6 || n.De("verano") != 4 {
		t.Fatalf("una tabla: %+v, %v", n, err)
	}
	if b, _ := json.Marshal(n); string(b) != `{"invierno":6,"verano":4}` {
		t.Fatalf("la tabla se escribe %s", b)
	}
	if err := json.Unmarshal([]byte(`2`), &n); err != nil || n.PorEpoca != nil || n.Uno != 2 {
		t.Fatalf("de tabla a número: %+v, %v", n, err)
	}
	if b, _ := json.Marshal(n); string(b) != `2` {
		t.Fatalf("el número se escribe %s", b)
	}
	if err := json.Unmarshal([]byte(`"6"`), &n); err == nil {
		t.Fatal("un texto no debería leerse")
	}
}

// La tabla tiene que traer todas las épocas, ninguna de más, y nada negativo.
func TestDesvioDelDiaSeValida(t *testing.T) {
	casos := map[string]string{
		`{"invierno": 6, "primavera": 3}`:                          "no trae la época verano",
		`{"invierno": 6, "primavera": 3, "verano": 3, "otono": 3}`: "trae la época otono, que no existe",
		`{"invierno": -1, "primavera": 3, "verano": 3}`:            "de invierno no puede ser negativo",
		`-2`: "no puede ser negativo",
	}
	for desvio, quiere := range casos {
		_, err := conDesvio(t, desvio, 0)
		if err == nil || !strings.Contains(err.Error(), quiere) {
			t.Errorf("%s: quería un error con %q, salió %v", desvio, quiere, err)
		}
	}
}

// Una tabla con el mismo número en todas las épocas da lo mismo, bit por bit, que el número
// solo; con y sin arrastre. Y una tabla que cambia una época deja las otras idénticas, también
// los primeros días después del cambio de época (cada día mide todo lo que suma con su época).
func TestDesvioDelDiaPorEpoca(t *testing.T) {
	for _, arrastre := range []float64{0, 0.7} {
		uno := debe(t, `3`, arrastre)
		igualTabla := debe(t, `{"invierno": 3, "primavera": 3, "verano": 3}`, arrastre)
		otro := debe(t, `{"invierno": 6, "primavera": 3, "verano": 3}`, arrastre)
		ti, _ := cargar(t, rutaInventado)
		zona := ti.Zona()
		invierno := 0
		for t0 := time.Date(2026, 1, 1, 0, 0, 0, 0, zona); t0.Year() == 2026; t0 = t0.Add(97 * time.Minute) {
			a := uno.Estado(t0)
			if !igual(a, igualTabla.Estado(t0)) {
				t.Fatalf("arrastre %v, %v: la tabla con todo en 3 sale distinta que el 3 solo", arrastre, t0)
			}
			e := uno.NombreEpoca(uno.EpocaDeMes(int(t0.Month())))
			b := otro.Estado(t0)
			if e != "invierno" && !igual(a, b) {
				t.Fatalf("arrastre %v, %v: cambiar el invierno cambia %s", arrastre, t0, e)
			}
			// En invierno, el desvío del día es el mismo sorteo con el doble.
			if e == "invierno" && t0.Hour() == 0 && t0.Minute() < 97 {
				pa := uno.PlanDelDia(t0.Year(), int(t0.Month()), t0.Day())
				pb := otro.PlanDelDia(t0.Year(), int(t0.Month()), t0.Day())
				if pb.DesvioTemp() != 2*pa.DesvioTemp() {
					t.Fatalf("arrastre %v, %v: en invierno %v, quería el doble de %v", arrastre, t0, pb.DesvioTemp(), pa.DesvioTemp())
				}
				invierno++
			}
		}
		if invierno == 0 {
			t.Fatal("no se miró ningún día de invierno")
		}
	}
}
