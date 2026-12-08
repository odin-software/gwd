package clima_test

// Regla 2, punto 7: el agua de cada aguacero por mes, con el mundo inventado (que no lo trae).

import (
	"encoding/json"
	"math"
	"os"
	"testing"
	"time"

	"gwd/demo-01/sim/clima"
	"gwd/demo-01/sim/cuentas"
	"gwd/demo-01/sim/mundo"
)

const rutaInventado = "../config/pruebas/inventado.json"

// inventado arma el clima del mundo inventado; si agua no es nil, con ese agua_por_mes.
func inventado(t *testing.T, agua []float64) (*clima.Clima, *time.Location) {
	t.Helper()
	b, err := os.ReadFile(rutaInventado)
	if err != nil {
		t.Fatal(err)
	}
	var cfg mundo.Config
	if err := json.Unmarshal(b, &cfg); err != nil {
		t.Fatal(err)
	}
	if cfg.Clima.Lluvia.AguaPorMes != nil {
		t.Fatal("el mundo inventado no debería traer agua_por_mes: es la prueba de que puede faltar")
	}
	cfg.Clima.Lluvia.AguaPorMes = agua
	c, err := clima.Nuevo(cfg.Clima, cfg.Semilla)
	if err != nil {
		t.Fatal(err)
	}
	m, err := mundo.Cargar(rutaInventado)
	if err != nil {
		t.Fatal(err)
	}
	return c, m.Tiempo.Zona()
}

// Sin agua_por_mes y con doce unos, el mundo inventado da exactamente lo mismo. Con otro agua,
// los aguaceros son los mismos (cuántos, cuándo y cuánto duran) y solo cambia cuánto llueve:
// las nubes, la temperatura y el viento no se enteran, y nada pasa del pico más alto de las clases.
func TestAguaDelMesEnElMundoInventado(t *testing.T) {
	sin, zona := inventado(t, nil)
	unos, _ := inventado(t, []float64{1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1})
	// Enero normal, junio con el doble, en medio se pasa de a poco.
	agua := []float64{1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1}
	con, _ := inventado(t, agua)

	techo := 0.0
	for _, cl := range sin.Config().Lluvia.Clases {
		techo = math.Max(techo, cl.Pico[1])
	}
	mmSin, mmCon, lloviendo := map[time.Month]float64{}, map[time.Month]float64{}, 0
	for t0 := time.Date(2026, 1, 1, 0, 0, 0, 0, zona); t0.Year() == 2026; t0 = t0.Add(10 * time.Minute) {
		a, u, b := sin.Estado(t0), unos.Estado(t0), con.Estado(t0)
		if !igual(a, u) {
			t.Fatalf("%v: con doce unos cambia el clima: %+v contra %+v", t0, a, u)
		}
		if a.Nubes != b.Nubes || a.Temperatura != b.Temperatura || a.VientoFuerza != b.VientoFuerza || a.VientoRumbo != b.VientoRumbo {
			t.Fatalf("%v: el agua del mes cambió algo que no es la lluvia: %+v contra %+v", t0, a, b)
		}
		if (a.Lluvia > 0) != (b.Lluvia > 0) || len(a.LluviaCerca) != len(b.LluviaCerca) {
			t.Fatalf("%v: el agua del mes cambió cuándo llueve: %+v contra %+v", t0, a, b)
		}
		if b.Lluvia < a.Lluvia || b.Lluvia > 2*a.Lluvia || b.Lluvia > techo {
			t.Fatalf("%v: con agua llueve %.3f, sin agua %.3f, techo %.0f", t0, b.Lluvia, a.Lluvia, techo)
		}
		if a.Lluvia > 0 {
			lloviendo++
		}
		mmSin[t0.Month()] += a.Lluvia / 6
		mmCon[t0.Month()] += b.Lluvia / 6
	}
	if lloviendo == 0 {
		t.Fatal("en el mundo inventado no llovió en 2026")
	}
	t.Logf("enero %.1f / %.1f mm, junio %.1f / %.1f mm (sin / con)", mmSin[time.January], mmCon[time.January], mmSin[time.June], mmCon[time.June])
	if mmCon[time.January] != mmSin[time.January] {
		t.Errorf("enero, con agua 1 a los dos lados, cambió: %.1f contra %.1f mm", mmCon[time.January], mmSin[time.January])
	}
	if mmSin[time.June] == 0 || mmCon[time.June] < 1.5*mmSin[time.June] {
		t.Errorf("junio con el doble de agua: %.1f mm, sin ella %.1f", mmCon[time.June], mmSin[time.June])
	}

	// Los aguaceros de cada día son los mismos, con su agua: la del día en que empiezan, mezclada
	// entre dos mitades de mes (la misma cuenta que entreMeses, escrita aparte).
	revisados := 0
	for d := time.Date(2026, 1, 1, 0, 0, 0, 0, zona); d.Year() == 2026; d = d.AddDate(0, 0, 1) {
		pa := sin.PlanDelDia(d.Year(), int(d.Month()), d.Day())
		pb := con.PlanDelDia(d.Year(), int(d.Month()), d.Day())
		if len(pa.Aqui) != len(pb.Aqui) || len(pa.Cerca) != len(pb.Cerca) {
			t.Fatalf("%v: cambió cuántos aguaceros hay", d)
		}
		for i := range pa.Aqui {
			x, y := pa.Aqui[i], pb.Aqui[i]
			if x.Inicio != y.Inicio || x.Duracion != y.Duracion || x.Clase != y.Clase || x.Pico != y.Pico {
				t.Fatalf("%v: cambió un aguacero: %+v contra %+v", d, x, y)
			}
			if x.Agua != 1 {
				t.Fatalf("%v: sin agua_por_mes el agua es %v", d, x.Agua)
			}
			if e := aguaEsperada(agua, d); y.Agua != e {
				t.Fatalf("%v: agua %v, esperada %v", d, y.Agua, e)
			}
			revisados++
		}
	}
	if revisados == 0 {
		t.Fatal("no se revisó el agua de ningún aguacero de aquí")
	}
}

// aguaEsperada: cada mes vale su número a mitad de mes, y entre dos mitades se va en línea recta.
func aguaEsperada(agua []float64, d time.Time) float64 {
	dias := float64(time.Date(d.Year(), d.Month()+1, 1, 0, 0, 0, 0, time.UTC).Sub(time.Date(d.Year(), d.Month(), 1, 0, 0, 0, 0, time.UTC)).Hours() / 24)
	pos := float64(d.Month()-1) + (float64(d.Day())-0.5)/dias - 0.5
	i := int(math.Floor(pos))
	return cuentas.Mezcla(agua[(i+12)%12], agua[(i+13)%12], pos-float64(i))
}

// agua_por_mes trae doce números mayores que cero, o ninguno.
func TestAguaDelMesMalEscrita(t *testing.T) {
	for _, agua := range [][]float64{{1, 1, 1}, {1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1}, {1, 1, 1, 1, 1, 1, -1, 1, 1, 1, 1, 1}} {
		b, _ := os.ReadFile(rutaInventado)
		var cfg mundo.Config
		if err := json.Unmarshal(b, &cfg); err != nil {
			t.Fatal(err)
		}
		cfg.Clima.Lluvia.AguaPorMes = agua
		if _, err := clima.Nuevo(cfg.Clima, cfg.Semilla); err == nil {
			t.Errorf("agua_por_mes %v debería fallar", agua)
		}
	}
}
