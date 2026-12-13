package servidor

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"gwd/demo-03/sim/armar"
	"gwd/motor/taller"
)

func armado(t *testing.T, mem []byte, ahora func() time.Time) (*Servidor, *taller.Reloj) {
	t.Helper()
	m, err := armar.Cargar("../config/demo.json")
	if err != nil {
		t.Fatal(err)
	}
	r := taller.NuevoReloj(ahora)
	v, _, err := Arrancar(m, mem, r, true)
	if err != nil {
		t.Fatal(err)
	}
	return Nuevo(m, v, r, true), r
}

func fijo(t time.Time) func() time.Time { return func() time.Time { return t } }

func TestEstadoTraeElContrato(t *testing.T) {
	s, _ := armado(t, nil, fijo(time.Date(2026, 1, 10, 3, 0, 0, 0, time.UTC)))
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
	}
	if err := json.Unmarshal(w.Body.Bytes(), &r); err != nil {
		t.Fatal(err)
	}
	for i, c := range r.Datos.Cosas {
		_, verde := c["verde"]
		if (s.mundo.Lugar.Cosas[i].Clase == "mata") != verde {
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
	// Sin -local no hay órdenes, y no hay días enteros (a-0014, punto 4).
	for _, ruta := range []string{"/dia?fecha=2026-01-10", "/orden"} {
		w := httptest.NewRecorder()
		s.Manejador(false).ServeHTTP(w, httptest.NewRequest("POST", ruta, nil))
		if w.Code != http.StatusNotFound && w.Code != http.StatusMethodNotAllowed {
			t.Errorf("%s da %d", ruta, w.Code)
		}
	}
}

func orden(t *testing.T, s *Servidor, cuerpo string) {
	t.Helper()
	q := httptest.NewRequest("POST", "/orden", bytes.NewBufferString(cuerpo))
	q.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	s.Manejador(true).ServeHTTP(w, q)
	if w.Code != 200 {
		t.Fatalf("%s: %d %s", cuerpo, w.Code, w.Body.String())
	}
}

// En local: recargar conserva la memoria y el reloj; ir_a hacia adelante se pone al día; hacia
// atrás es renacer; renacer empieza de nuevo (A-0009, punto 5; a-0014, punto 5).
func TestLocalRecargarIrARenacer(t *testing.T) {
	ahora := time.Date(2026, 1, 10, 3, 0, 0, 0, time.UTC)
	s, r := armado(t, nil, fijo(ahora))
	nacio := s.vivo.Instante()
	orden(t, s, `{"orden":"pausar"}`)
	orden(t, s, `{"orden":"ir_a","momento":"2026-01-15T12:00"}`)
	for s.vuelta() {
	}
	adelante := s.vivo.Instante()
	if adelante <= nacio+4*86400000 {
		t.Fatalf("ir_a hacia adelante no se puso al día: %d", adelante-nacio)
	}
	mem, err := s.Memoria()
	if err != nil {
		t.Fatal(err)
	}
	// Recargar: un servidor nuevo con la memoria sigue desde ahí, con el reloj como estaba.
	s2, r2 := armado(t, mem, fijo(ahora.Add(time.Hour)))
	if s2.vivo.Instante() != adelante {
		t.Fatalf("recargar no conservó la memoria")
	}
	i1, _, p1 := r.Estado()
	i2, _, p2 := r2.Estado()
	if i1 != i2 || !p2 || !p1 {
		t.Fatalf("recargar no conservó el reloj: %d %v, %d %v", i1, p1, i2, p2)
	}
	// Hacia atrás es renacer en ese instante.
	orden(t, s2, `{"orden":"ir_a","momento":"2026-01-12T00:00"}`)
	if got := s2.vivo.Instante(); got >= adelante {
		t.Fatalf("ir_a hacia atrás no renació")
	}
	m1, _ := s2.Memoria()
	orden(t, s2, `{"orden":"renacer"}`)
	m2, _ := s2.Memoria()
	if !bytes.Equal(m1, m2) {
		t.Fatalf("renacer en el mismo instante tiene que dar lo mismo que nacer ahí")
	}
}

func TestMemoriaDanadaNoArranca(t *testing.T) {
	m, _ := armar.Cargar("../config/demo.json")
	for _, mala := range []string{`{`, `{"memoria":{"valores":{"x":"y"}}}`, `{"memoria":{}}`, `{"otra":1}`} {
		if _, _, err := Arrancar(m, []byte(mala), taller.NuevoReloj(nil), true); err == nil {
			t.Errorf("%s: se aceptó", mala)
		}
	}
}

// Con el dueño corriendo, ir_a hacia atrás deja el mundo en ese instante: el dueño no lo vuelve a
// llevar al instante de antes.
func TestIrAtrasConElDuenoCorriendo(t *testing.T) {
	s, _ := armado(t, nil, time.Now)
	s.Empezar()
	defer s.Cerrar()
	orden(t, s, `{"orden":"ritmo","valor":100000}`)
	orden(t, s, `{"orden":"ir_a","momento":"2026-03-01T00:00"}`)
	limite := time.Date(2026, 2, 2, 0, 0, 0, 0, s.mundo.Tiempo.Zona()).UnixMilli()
	for i := 0; i < 5; i++ {
		orden(t, s, `{"orden":"ir_a","momento":"2026-02-01T00:00"}`)
		s.mu.Lock()
		got := s.vivo.Instante()
		s.mu.Unlock()
		if got > limite {
			t.Fatalf("después de ir hacia atrás, el mundo está en %s", time.UnixMilli(got))
		}
		orden(t, s, `{"orden":"ir_a","momento":"2026-02-20T00:00"}`)
		time.Sleep(5 * time.Millisecond)
	}
}

// Si el dueño entra en pánico, el Demo 3 contesta 503 y no guarda más; nada más se cae.
func TestPanicoDelDueno(t *testing.T) {
	s, _ := armado(t, nil, fijo(time.Date(2026, 1, 10, 3, 0, 0, 0, time.UTC)))
	guardados := 0
	s.Guardar = func([]byte) { guardados++ }
	s.mu.Lock()
	s.vivo = nil // el próximo paso entra en pánico
	s.mu.Unlock()
	s.Empezar()
	<-s.parado
	w := httptest.NewRecorder()
	s.Manejador(true).ServeHTTP(w, httptest.NewRequest("GET", "/estado", nil))
	if w.Code != http.StatusServiceUnavailable {
		t.Fatalf("después del pánico, estado da %d", w.Code)
	}
	s.Cerrar()
	if guardados != 0 {
		t.Fatalf("guardó %d veces después del pánico", guardados)
	}
}

// Congelar guarda una vez y deja de avanzar y de guardar, también al cerrar; las órdenes esperan.
func TestCongelar(t *testing.T) {
	s, r := armado(t, nil, fijo(time.Date(2026, 1, 10, 3, 0, 0, 0, time.UTC)))
	guardados := 0
	s.Guardar = func([]byte) { guardados++ }
	s.Congelar()
	if guardados != 1 {
		t.Fatalf("congelar guardó %d veces", guardados)
	}
	antes := s.vivo.Instante()
	r.IrA(antes + 30*86400000)
	s.vuelta()
	if s.vivo.Instante() != antes {
		t.Fatal("congelado, avanzó")
	}
	q := httptest.NewRequest("POST", "/orden", bytes.NewBufferString(`{"orden":"renacer"}`))
	q.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	s.Manejador(true).ServeHTTP(w, q)
	if w.Code != http.StatusServiceUnavailable {
		t.Fatalf("congelado, una orden da %d", w.Code)
	}
	s.Cerrar()
	if guardados != 1 {
		t.Fatalf("congelado, cerrar guardó")
	}
	// Descongelar (el nuevo no arrancó) vuelve a avanzar.
	s2, r2 := armado(t, nil, fijo(time.Date(2026, 1, 10, 3, 0, 0, 0, time.UTC)))
	s2.Congelar()
	s2.Descongelar()
	r2.IrA(s2.vivo.Instante() + 86400000)
	s2.vuelta()
	if s2.vivo.Instante() == antes {
		t.Fatal("descongelado, no avanzó")
	}
}
