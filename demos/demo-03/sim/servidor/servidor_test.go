package servidor

// Lo del dueño y la memoria (recargar, ir_a, renacer, congelar, el pánico) se prueba en el motor
// (motor/servir), con un mundo de prueba. Aquí, lo propio del Demo 3: sus datos y cómo le da al
// motor su nacimiento.

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"gwd/motor/armar"
	"gwd/motor/mundo"
	"gwd/motor/servir"
	"gwd/motor/taller"
)

func cargar(t *testing.T) *armar.Mundo {
	t.Helper()
	m, err := armar.Cargar("../config/demo.json")
	if err != nil {
		t.Fatal(err)
	}
	return m
}

func armado(t *testing.T, m *armar.Mundo, mem []byte, ahora func() time.Time) (*Servidor, *mundo.Vivo, []string) {
	t.Helper()
	r := taller.NuevoReloj(ahora)
	v, avisos, err := Arrancar(m, mem, r, true)
	if err != nil {
		t.Fatal(err)
	}
	s, err := Nuevo(m, v, r, true)
	if err != nil {
		t.Fatal(err)
	}
	return s, v, avisos
}

func fijo(t time.Time) func() time.Time { return func() time.Time { return t } }

func TestEstadoTraeElContrato(t *testing.T) {
	m := cargar(t)
	s, _, _ := armado(t, m, nil, fijo(time.Date(2026, 1, 10, 3, 0, 0, 0, time.UTC)))
	w := httptest.NewRecorder()
	s.Manejador(false).ServeHTTP(w, httptest.NewRequest("GET", "/estado", nil))
	if w.Code != 200 {
		t.Fatal(w.Code, w.Body.String())
	}
	var r struct {
		Datos struct {
			Cosas []map[string]any `json:"cosas"`
			Entes []map[string]any `json:"entes"`
		} `json:"datos"`
		Reloj map[string]any `json:"reloj"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &r); err != nil {
		t.Fatal(err)
	}
	for i, c := range r.Datos.Cosas {
		_, verde := c["verde"]
		if (m.Lugar.Cosas[i].Clase == "mata") != verde {
			t.Errorf("%v: verde solo en las matas", c["nombre"])
		}
	}
	if len(r.Datos.Entes) != 5 {
		t.Fatalf("%d entes", len(r.Datos.Entes))
	}
	for _, k := range []string{"nombre", "clase", "tamano", "donde", "hace", "ante", "calor", "energia", "agotado", "manda"} {
		if _, ok := r.Datos.Entes[0][k]; !ok {
			t.Errorf("a un ente le falta %s", k)
		}
	}
	if _, ok := r.Reloj["poniendose_al_dia"]; !ok {
		t.Error("al reloj le falta poniendose_al_dia")
	}
	// Sin -local no hay órdenes, y no hay días enteros (a-0014, punto 4).
	for _, ruta := range []string{"/dia?fecha=2026-01-10", "/orden"} {
		w := httptest.NewRecorder()
		s.Manejador(false).ServeHTTP(w, httptest.NewRequest("POST", ruta, nil))
		if w.Code != http.StatusNotFound && w.Code != http.StatusMethodNotAllowed {
			t.Errorf("%s da %d", ruta, w.Code)
		}
	}
}

func TestMemoriaDanadaNoArranca(t *testing.T) {
	m := cargar(t)
	for _, mala := range []string{`{`, `{"memoria":{"valores":{"x":"y"}}}`, `{"memoria":{}}`, `{"otra":1}`} {
		if _, _, err := Arrancar(m, []byte(mala), taller.NuevoReloj(nil), true); err == nil {
			t.Errorf("%s: se aceptó", mala)
		}
	}
}

// a-0015: la memoria lleva el nacimiento de demo.json, y con otro nacimiento el mundo renace.
func TestNacimiento(t *testing.T) {
	m := cargar(t)
	ahora := time.Date(2026, 1, 10, 3, 0, 0, 0, time.UTC)
	s, v, _ := armado(t, m, nil, fijo(ahora))
	v.Avanzar(v.Instante() + 2*86400000)
	vivido := v.Instante()
	mem, err := s.Memoria()
	if err != nil {
		t.Fatal(err)
	}
	a, err := servir.LeerArchivo(mem)
	if err != nil {
		t.Fatal(err)
	}
	if a.Nacimiento == "" || a.Nacimiento != m.Demo.Nacimiento {
		t.Fatalf("la memoria guarda el nacimiento %q", a.Nacimiento)
	}
	if _, v2, avisos := armado(t, m, mem, fijo(ahora.Add(time.Hour))); v2.Instante() != vivido || len(avisos) != 0 {
		t.Fatalf("con el mismo nacimiento no siguió: %d (%v)", v2.Instante()-vivido, avisos)
	}
	a.Nacimiento = "otro"
	b, _ := json.Marshal(a)
	if _, v3, avisos := armado(t, m, b, fijo(ahora.Add(time.Hour))); v3.Instante() == vivido || len(avisos) != 1 || !strings.Contains(avisos[0], "renace") {
		t.Fatalf("con otro nacimiento no renació: %v", avisos)
	}
}

// sin arma el mundo de config/demo.json sin el sistema dado.
func sin(t *testing.T, sistema string) *armar.Mundo {
	t.Helper()
	var d armar.Demo
	if err := mundo.LeerJSON("../config/demo.json", &d); err != nil {
		t.Fatal(err)
	}
	var ps []armar.Pieza
	for _, p := range d.Sistemas {
		if p.Sistema != sistema {
			ps = append(ps, p)
		}
	}
	d.Sistemas = ps
	m, err := armar.Armar(nil, "../config", d)
	if err != nil {
		t.Fatal(err)
	}
	return m
}

// Un mundo sin lo que lee el contrato no arma servidor: da error, no un nil más tarde.
func TestSinLoQueLeeElContrato(t *testing.T) {
	for _, s := range []string{"crecer", "notar"} {
		m := sin(t, s)
		r := taller.NuevoReloj(time.Now)
		if _, _, err := Arrancar(m, nil, r, true); err == nil {
			t.Errorf("sin %s, Arrancar no dio error", s)
		}
		if _, err := Nuevo(m, nil, r, true); err == nil {
			t.Errorf("sin %s, Nuevo no dio error", s)
		}
	}
}
