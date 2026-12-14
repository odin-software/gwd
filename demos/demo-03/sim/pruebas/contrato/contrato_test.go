// Package contrato_test prueba el contrato del Demo 3 (contrato/datos.json) puesto en su mundo
// vivo con el servidor del motor. Lo del dueño y la memoria (recargar, ir_a, renacer, congelar,
// el pánico) se prueba en el motor (motor/servir), con un mundo de prueba.
package contrato_test

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"gwd/motor/armar"
	"gwd/motor/crecer"
	"gwd/motor/mundo"
	"gwd/motor/servir"
	"gwd/motor/taller"
)

const rutaDemo = "../../config/demo.json"

func cargar(t testing.TB) (*armar.Mundo, *servir.Lectura) {
	t.Helper()
	m, err := armar.Cargar(rutaDemo)
	if err != nil {
		t.Fatal(err)
	}
	l, err := servir.CargarContrato(nil, m)
	if err != nil {
		t.Fatal(err)
	}
	return m, l
}

// armado arranca el mundo vivo como gwd: desde la memoria, o naciendo si mem es nil.
func armado(t *testing.T, m *armar.Mundo, l *servir.Lectura, mem []byte, ahora func() time.Time) (*servir.Servidor[servir.Datos], *mundo.Vivo, []string, error) {
	t.Helper()
	r := taller.NuevoReloj(ahora)
	v, err := m.Vivo()
	if err != nil {
		t.Fatal(err)
	}
	avisos, err := servir.Arrancar(v, m.Demo.Nacimiento, mem, r, true)
	if err != nil {
		return nil, nil, nil, err
	}
	s := servir.ConMemoria(v, m.Tiempo.Zona(), r, l.Datos, servir.Opciones{Nombre: "el Demo 3", Nacimiento: m.Demo.Nacimiento, Local: true})
	return s, v, avisos, nil
}

func fijo(t time.Time) func() time.Time { return func() time.Time { return t } }

func TestEstadoTraeElContrato(t *testing.T) {
	m, l := cargar(t)
	s, _, _, err := armado(t, m, l, nil, fijo(time.Date(2026, 1, 10, 3, 0, 0, 0, time.UTC)))
	if err != nil {
		t.Fatal(err)
	}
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
	if len(r.Datos.Cosas) != len(m.Lugar.Cosas) {
		t.Fatalf("%d cosas", len(r.Datos.Cosas))
	}
	// mojado, verde y seco salen en lo que crecer hace crecer (tiene tope), no por la clase: las
	// matas y, desde la versión 3 (m-0042), el barro de los bulbos.
	cr, err := armar.Sistema[*crecer.Sistema](m)
	if err != nil {
		t.Fatal(err)
	}
	crece := 0
	for i, c := range r.Datos.Cosas {
		k := m.Lugar.Cosas[i]
		tiene := cr.Tope(k.Nombre) > 0
		if tiene {
			crece++
		}
		if (k.Clase == "mata" || k.Clase == "barro") != tiene {
			t.Errorf("%s: de clase %s, crecer no la hace crecer", k.Nombre, k.Clase)
		}
		for _, d := range []string{"mojado", "verde", "seco"} {
			if _, hay := c[d]; hay != tiene {
				t.Errorf("%v: %s solo en lo que crece", c["nombre"], d)
			}
		}
	}
	if crece != 14 {
		t.Errorf("crecen %d cosas: trece matas y el barro", crece)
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
	m, l := cargar(t)
	for _, mala := range []string{`{`, `{"memoria":{"valores":{"x":"y"}}}`, `{"memoria":{}}`, `{"otra":1}`} {
		if _, _, _, err := armado(t, m, l, []byte(mala), time.Now); err == nil {
			t.Errorf("%s: se aceptó", mala)
		}
	}
}

// a-0015: la memoria lleva el nacimiento de demo.json, y con otro nacimiento el mundo renace.
func TestNacimiento(t *testing.T) {
	m, l := cargar(t)
	ahora := time.Date(2026, 1, 10, 3, 0, 0, 0, time.UTC)
	s, v, _, err := armado(t, m, l, nil, fijo(ahora))
	if err != nil {
		t.Fatal(err)
	}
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
	if _, v2, avisos, err := armado(t, m, l, mem, fijo(ahora.Add(time.Hour))); err != nil || v2.Instante() != vivido || len(avisos) != 0 {
		t.Fatalf("con el mismo nacimiento no siguió: %v (%v)", err, avisos)
	}
	a.Nacimiento = "otro"
	b, _ := json.Marshal(a)
	if _, v3, avisos, err := armado(t, m, l, b, fijo(ahora.Add(time.Hour))); err != nil || v3.Instante() == vivido || len(avisos) != 1 || !strings.Contains(avisos[0], "renace") {
		t.Fatalf("con otro nacimiento no renació: %v %v", err, avisos)
	}
}

// sin arma el mundo de config/demo.json sin el sistema dado.
func sin(t *testing.T, sistema string) *armar.Mundo {
	t.Helper()
	var d armar.Demo
	if err := mundo.LeerJSON(rutaDemo, &d); err != nil {
		t.Fatal(err)
	}
	var ps []armar.Pieza
	for _, p := range d.Sistemas {
		if p.Sistema != sistema {
			ps = append(ps, p)
		}
	}
	d.Sistemas = ps
	m, err := armar.Armar(nil, "../../config", d)
	if err != nil {
		t.Fatal(err)
	}
	return m
}

// Un mundo sin lo que lee el contrato no se deja leer: da error, no un dato vacío más tarde.
func TestSinLoQueLeeElContrato(t *testing.T) {
	for _, s := range []string{"crecer", "notar"} {
		if _, err := servir.CargarContrato(nil, sin(t, s)); err == nil {
			t.Errorf("sin %s, el contrato no dio error", s)
		}
	}
}
