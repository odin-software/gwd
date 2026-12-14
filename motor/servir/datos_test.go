package servir

import (
	"context"
	"encoding/json"
	"math"
	"math/rand/v2"
	"net/http/httptest"
	"testing"
	"time"

	"gwd/motor/comun"
	"gwd/motor/nombres"
	"gwd/motor/taller"
)

// Los Datos se escriben byte por byte como los escribe encoding/json: números y textos.
func TestDatosComoEncodingJSON(t *testing.T) {
	numeros := []float64{0, math.Copysign(0, -1), 1, -1, 0.1, 21.456, 1e-6, 9.99e-7, 1e-7, -1e-9, 1e20, 1e21, 1.5e300,
		123456789.123, 0.30000000000000004, 359.99, 5e-324, math.MaxFloat64, math.NaN(), math.Inf(1)}
	r := rand.New(rand.NewPCG(1, 2))
	for i := 0; i < 20000; i++ {
		numeros = append(numeros, math.Float64frombits(r.Uint64()), (r.Float64()-0.5)*math.Pow(10, float64(r.IntN(50)-25)))
	}
	for _, f := range numeros {
		if math.IsNaN(f) || math.IsInf(f, 0) {
			if _, err := agregarNumero(nil, f); err == nil {
				t.Errorf("%v: sin error", f)
			}
			continue
		}
		quiero, _ := json.Marshal(f)
		if b, _ := agregarNumero(nil, f); string(b) != string(quiero) {
			t.Fatalf("%v: %s, encoding/json da %s", f, b, quiero)
		}
	}
	textos := []string{"", "hola", "mata-01", `"comillas" y \barra`, "<b>&amp;</b>", "ñandú é", "\x00\x01\b\f\n\r\t\x1f\x7f",
		"  ", "malo \xff\xfe medio", "emoji 🦘", string([]byte{0xe2, 0x80})}
	for i := 0; i < 5000; i++ {
		b := make([]byte, r.IntN(12))
		for j := range b {
			b[j] = byte(r.Uint32())
		}
		textos = append(textos, string(b))
	}
	for _, s := range textos {
		quiero, _ := json.Marshal(s)
		if b := agregarTexto(nil, s); string(b) != string(quiero) {
			t.Fatalf("%q: %s, encoding/json da %s", s, b, quiero)
		}
	}
	// Y unos Datos con todo, como un mapa ordenado.
	var d Datos
	d.numero("n", -0.5)
	d.texto("t", "<x>")
	d.siNo("s", true)
	d.conTextos("ts", []string{})
	d.conLista("l", []Datos{{}, d})
	b, err := json.Marshal(d)
	if quiero := `{"n":-0.5,"t":"\u003cx\u003e","s":true,"ts":[],"l":[{},{"n":-0.5,"t":"\u003cx\u003e","s":true,"ts":[]}]}`; err != nil || string(b) != quiero {
		t.Fatalf("%s %v", b, err)
	}
	d.numero("malo", math.NaN())
	if _, err := json.Marshal(d); err == nil {
		t.Error("NaN sin error")
	}
}

// Dividir entre un fijo que puede ser 0 o menos, sin solo_si_fijo con el mismo nombre, no se
// acepta; tampoco listas, cosas o entes sin campos, ni dos campos de cosas o de entes.
func TestContratoEntreYCampos(t *testing.T) {
	for _, malo := range []string{
		`{"campos":[{"campo":"l","tipo":"lista","de":"l"}]}`,
		`{"campos":[{"campo":"c","tipo":"cosas"}]}`,
		`{"campos":[{"campo":"e","tipo":"entes","campos":[]}]}`,
		`{"campos":[{"campo":"c","tipo":"cosas","campos":[{"campo":"n","tipo":"nombre"}]},{"campo":"d","tipo":"cosas","campos":[{"campo":"n","tipo":"nombre"}]}]}`,
		`{"campos":[{"campo":"e","tipo":"entes","campos":[{"campo":"n","tipo":"nombre"}]},{"campo":"f","tipo":"entes","campos":[{"campo":"n","tipo":"nombre"}]}]}`,
	} {
		if _, err := LeerContrato([]byte(malo)); err == nil {
			t.Errorf("se leyó: %s", malo)
		}
	}
	m := mundoDePrueba(t, bichos{}, ceroEnRoca{})
	for _, caso := range []struct {
		contrato string
		bien     bool
	}{
		{`{"campos":[{"campo":"c","tipo":"cosas","campos":[{"campo":"a","de":"agua","entre":"medida"}]}]}`, false},
		{`{"campos":[{"campo":"c","tipo":"cosas","campos":[{"campo":"a","de":"agua","entre":"medida","solo_si_fijo":"medida"}]}]}`, true},
		{`{"campos":[{"campo":"c","tipo":"cosas","campos":[{"campo":"a","de":"agua","entre":"medida","solo_si_fijo":"tope"}]}]}`, true},
		{`{"campos":[{"campo":"c","tipo":"cosas","campos":[{"campo":"a","de":"agua","entre":"tope"}]}]}`, false},
	} {
		c, err := LeerContrato([]byte(caso.contrato))
		if err != nil {
			t.Fatal(err)
		}
		if _, err := c.Para(m); (err == nil) != caso.bien {
			t.Errorf("%s: %v", caso.contrato, err)
		}
	}
}

// ceroEnRoca da medida 0 en la roca y 2 en el charco.
type ceroEnRoca struct{}

func (ceroEnRoca) Nombre() string                        { return "cero" }
func (ceroEnRoca) Lee() []string                         { return nil }
func (ceroEnRoca) Deja() []string                        { return nil }
func (ceroEnRoca) Escribir(*comun.Pizarra, comun.Pasado) {}
func (ceroEnRoca) Fijo(nombre string) (any, bool) {
	x, ok := map[string]any{nombres.DeCosa("roca", "medida"): 0.0, nombres.DeCosa("charco", "medida"): 2.0}[nombre]
	return x, ok
}

// Si la respuesta no se puede escribir en JSON, el flujo no manda una línea vacía.
func TestFlujoSinLineaVacia(t *testing.T) {
	type malo struct{ X float64 }
	r := taller.NuevoReloj(nil)
	s := Nuevo(func(i int64) *comun.Pizarra { return comun.Nueva(i) }, time.UTC, r,
		func(*comun.Pizarra) malo { return malo{math.NaN()} })
	ctx, cancelar := context.WithTimeout(context.Background(), 350*time.Millisecond)
	defer cancelar()
	w := httptest.NewRecorder()
	s.Manejador(false).ServeHTTP(w, httptest.NewRequest("GET", "/flujo?cada=100", nil).WithContext(ctx))
	if w.Body.Len() != 0 {
		t.Fatalf("el flujo mandó %q", w.Body.String())
	}
}
