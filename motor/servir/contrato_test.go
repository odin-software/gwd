package servir

import (
	"encoding/json"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

	"gwd/motor/armar"
	"gwd/motor/comun"
	"gwd/motor/lugar"
	"gwd/motor/mundo"
	"gwd/motor/nombres"
	"gwd/motor/taller"
	"gwd/motor/tiempo"
)

// bichos es un sistema de prueba, de ningún demo: dice qué entes hay (a y b), dónde está cada uno
// y si hay luz en palabras, y sabe datos fijos de los entes y el tope del charco.
type bichos struct{}

func (bichos) Nombre() string                        { return "bichos" }
func (bichos) Lee() []string                         { return nil }
func (bichos) Deja() []string                        { return nil }
func (bichos) Escribir(*comun.Pizarra, comun.Pasado) {}
func (bichos) Entes() []string                       { return []string{"a", "b"} }

func (bichos) Palabras(nombre string) func(float64) string {
	switch nombre {
	case "luz":
		return func(v float64) string { return map[float64]string{0: "apagada", 1: "prendida"}[v] }
	case nombres.DeEnte("a", "donde"), nombres.DeEnte("b", "donde"):
		return func(v float64) string {
			switch v {
			case 0:
				return "roca"
			case 1:
				return "charco"
			}
			return "fuera"
		}
	}
	return nil
}

func (bichos) Fijo(nombre string) (any, bool) {
	x, ok := map[string]any{
		nombres.DeEnte("a", "tipo"): "pez", nombres.DeEnte("b", "tipo"): "ave",
		nombres.DeEnte("a", "peso"): 1.23456, nombres.DeEnte("b", "peso"): 2.0,
		nombres.DeCosa("charco", "tope"): 4.0,
	}[nombre]
	return x, ok
}

// mundoDePrueba arma un mundo con el tiempo del mundo inventado, bichos y un lugar de dos cosas,
// sin ningún paquete de demo.
func mundoDePrueba(t *testing.T, sistemas ...comun.Sistema) *armar.Mundo {
	t.Helper()
	var cfg mundo.Config
	if err := mundo.LeerJSON("../config/pruebas/inventado.json", &cfg); err != nil {
		t.Fatal(err)
	}
	ti, err := tiempo.Nuevo(cfg.Tiempo)
	if err != nil {
		t.Fatal(err)
	}
	m := mundo.Nuevo("prueba", append([]comun.Sistema{ti}, sistemas...)...)
	m.Tiempo = ti
	l := &lugar.Lugar{Cosas: []lugar.Cosa{{Nombre: "roca", Caben: 2, Clase: "piedra"}, {Nombre: "charco", Caben: 1, Clase: "agua"}}}
	return &armar.Mundo{Mundo: m, Lugar: l}
}

func contratoDePrueba(t *testing.T) *Contrato {
	t.Helper()
	b, err := os.ReadFile("testdata/contrato.json")
	if err != nil {
		t.Fatal(err)
	}
	c, err := LeerContrato(b)
	if err != nil {
		t.Fatal(err)
	}
	return c
}

func pizarraDePrueba() *comun.Pizarra {
	p := comun.Nueva(0)
	p.Momento = time.Date(2026, 3, 4, 5, 6, 7, 0, time.UTC)
	p.Valores["temp"] = 21.456
	decimo := 0.1
	p.Valores["crudo"] = decimo + 0.2 // sin redondear: 0.30000000000000004
	p.Valores["rumbo"] = 359.97
	p.Valores[nombres.DeCosa("roca", "agua")] = 0.5
	p.Valores[nombres.DeCosa("charco", "agua")] = 6
	p.Valores[nombres.DeEnte("a", "donde")] = 1
	p.Valores[nombres.DeEnte("a", "cansado")] = 1
	p.Listas["gotas"] = []comun.Elemento{{"rumbo": 359.6, "fuerza": 2}, {"rumbo": 10, "fuerza": 0.004}}
	return p
}

const datosDePrueba = `{"momento":"2026-03-04T05:06","temp":21.5,"crudo":0.30000000000000004,"rumbo":0,"falta":0,` +
	`"luz":"prendida","hay":true,"gotas":[{"rumbo":0,"fuerza":2}],` +
	`"cosas":[{"nombre":"roca","caben":2,"clase":"piedra","quien":[]},{"nombre":"charco","caben":1,"clase":"agua","quien":["a"],"agua":1}],` +
	`"entes":[{"nombre":"a","tipo":"pez","peso":1.23,"donde":"charco","cansado":true},{"nombre":"b","tipo":"ave","peso":2,"donde":"fuera","cansado":false}]}`

// El contrato de prueba (testdata/contrato.json) en el mundo de prueba da, campo por campo y en
// su orden, lo que dice.
func TestContratoArmaLosDatos(t *testing.T) {
	l, err := contratoDePrueba(t).Para(mundoDePrueba(t, bichos{}))
	if err != nil {
		t.Fatal(err)
	}
	p := pizarraDePrueba()
	j, err := json.Marshal(l.Datos(p))
	if err != nil {
		t.Fatal(err)
	}
	if string(j) != datosDePrueba {
		t.Fatalf("datos:\n%s\nesperaba:\n%s", j, datosDePrueba)
	}
	// Con luz en la pizarra, las dos palabras salen.
	p.Valores["luz"] = 0
	j, _ = json.Marshal(l.Datos(p))
	if !strings.Contains(string(j), `"luz":"apagada","luz_omitida":"apagada","hay":true`) {
		t.Fatalf("con luz: %s", j)
	}
	// Los datos se leen también por clave.
	d := l.Datos(p)
	if d.Texto("momento") != "2026-03-04T05:06" || d.Numero("temp") != 21.5 || !d.SiNo("hay") ||
		len(d.Lista("cosas")) != 2 || d.Lista("cosas")[1].Textos("quien")[0] != "a" || d.Tiene("no_esta") {
		t.Fatalf("por clave: %+v", d)
	}
	// Y el servidor los da tal cual en /estado.
	r := taller.NuevoReloj(fijo(time.UnixMilli(0)))
	_ = r.Fijar(1000, 1, true)
	s := Nuevo(func(int64) *comun.Pizarra { return pizarraDePrueba() }, time.UTC, r, l.Datos)
	w := httptest.NewRecorder()
	s.Manejador(false).ServeHTTP(w, httptest.NewRequest("GET", "/estado", nil))
	quiero := `{"datos":` + datosDePrueba + `,"reloj":{"pausado":true,"ritmo":1,"momento_exacto":"2026-03-04T05:06:07.000","instante_ms":1000}}` + "\n"
	if w.Body.String() != quiero {
		t.Fatalf("/estado:\n%s\nesperaba:\n%s", w.Body, quiero)
	}
}

// Un contrato que no se entiende no se lee.
func TestContratoMalo(t *testing.T) {
	for _, malo := range []string{
		`{}`,
		`{"campos":[{"campo":"x","de":"x","otra":1}]}`,
		`{"campos":[{"campo":"x","tipo":"volar","de":"x"}]}`,
		`{"campos":[{"campo":"x","de":"x","decimales":5}]}`,
		`{"campos":[{"campo":"x","de":"x"},{"campo":"x","de":"y"}]}`,
		`{"campos":[{"campo":"x"}]}`,
		`{"campos":[{"campo":"x","tipo":"nombre"}]}`,
		`{"campos":[{"campo":"x","tipo":"palabra","de":"x","decimales":1}]}`,
		`{"campos":[{"campo":"x","de":"x","entre":"tope"}]}`,
		`{"campos":[{"campo":"c","tipo":"cosas","campos":[{"campo":"e","tipo":"entes_aqui","de":"donde"}]}]}`,
		`{"campos":[{"campo":"l","tipo":"lista","de":"l","solo_si_positivos":["y"],"campos":[{"campo":"x","de":"x"}]}]}`,
		`{"campos":[{"campo":"l","tipo":"lista","de":"l","campos":[{"campo":"x","tipo":"palabra","de":"x"}]}]}`,
		`{"campos":[{"campo":"c","tipo":"cosas","campos":[{"campo":"m","tipo":"momento"}]}]}`,
	} {
		if _, err := LeerContrato([]byte(malo)); err == nil {
			t.Errorf("se leyó: %s", malo)
		}
	}
}

// Un contrato que pide lo que el mundo no tiene no se pone en él.
func TestContratoPideLoQueElMundoNoTiene(t *testing.T) {
	c := contratoDePrueba(t)
	if _, err := c.Para(mundoDePrueba(t)); err == nil {
		t.Error("sin bichos (entes, palabras y fijos) se puso")
	}
	sinTiempo := mundoDePrueba(t, bichos{})
	sinTiempo.Tiempo = nil
	if _, err := c.Para(sinTiempo); err == nil {
		t.Error("sin tiempo se puso")
	}
	sinLugar := mundoDePrueba(t, bichos{})
	sinLugar.Lugar = nil
	if _, err := c.Para(sinLugar); err == nil {
		t.Error("sin lugar se puso")
	}
	for _, malo := range []string{
		`{"campos":[{"campo":"x","tipo":"palabra","de":"nadie_la_dice"}]}`,
		`{"campos":[{"campo":"e","tipo":"entes","campos":[{"campo":"x","tipo":"fijo","de":"nadie_lo_sabe"}]}]}`,
		`{"campos":[{"campo":"c","tipo":"cosas","campos":[{"campo":"x","de":"x","solo_si_fijo":"nadie_lo_sabe"}]}]}`,
		`{"campos":[{"campo":"c","tipo":"cosas","campos":[{"campo":"x","de":"x","entre":"clase"}]}]}`,
	} {
		c, err := LeerContrato([]byte(malo))
		if err != nil {
			t.Fatalf("%s: %v", malo, err)
		}
		if _, err := c.Para(mundoDePrueba(t, bichos{})); err == nil {
			t.Errorf("se puso: %s", malo)
		}
	}
}
