package servir

import (
	"bufio"
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"reflect"
	"strings"
	"testing"
	"time"

	"gwd/motor/comun"
	"gwd/motor/mundo"
	"gwd/motor/taller"
)

// Un mundo de prueba, de ningún demo: la hora sale del instante y un contador con memoria suma
// uno en cada paso.

type hora struct{}

func (hora) Nombre() string { return "hora" }
func (hora) Lee() []string  { return nil }
func (hora) Deja() []string { return nil }
func (hora) Escribir(p *comun.Pizarra, _ comun.Pasado) {
	p.Momento = time.UnixMilli(p.Instante).UTC()
}

type contador struct{}

func (contador) Nombre() string                                   { return "contador" }
func (contador) Lee() []string                                    { return nil }
func (contador) Deja() []string                                   { return []string{"cuenta"} }
func (contador) Escribir(*comun.Pizarra, comun.Pasado)            {}
func (contador) Recuerda() []string                               { return []string{"cuenta"} }
func (contador) Nacer(p *comun.Pizarra)                           { p.Valores["cuenta"] = 0 }
func (contador) Seguir(p *comun.Pizarra, _ int64, _ comun.Pasado) { p.Valores["cuenta"]++ }

const pasoMs = 10 * 60 * 1000

type datos struct {
	Momento string  `json:"momento"`
	Cuenta  float64 `json:"cuenta"`
}

func datosDe(p *comun.Pizarra) datos {
	return datos{Momento: p.Momento.Format("2006-01-02T15:04"), Cuenta: p.Valores["cuenta"]}
}

func fijo(t time.Time) func() time.Time { return func() time.Time { return t } }

func vivoNuevo(t *testing.T) *mundo.Vivo {
	t.Helper()
	v, err := mundo.NuevoVivo(mundo.Nuevo("prueba", hora{}, contador{}), pasoMs)
	if err != nil {
		t.Fatal(err)
	}
	return v
}

// armado arranca el mundo de prueba con memoria (nil: nace), en local.
func armado(t *testing.T, mem []byte, ahora func() time.Time) (*Servidor[datos], *taller.Reloj) {
	t.Helper()
	r := taller.NuevoReloj(ahora)
	v := vivoNuevo(t)
	if _, err := Arrancar(v, "2026-01-01", mem, r, true); err != nil {
		t.Fatal(err)
	}
	return ConMemoria(v, time.UTC, r, datosDe, Opciones{Nombre: "el mundo de prueba", Nacimiento: "2026-01-01", Local: true}), r
}

func pedir(h http.Handler, metodo, ruta, cuerpo string) *httptest.ResponseRecorder {
	q := httptest.NewRequest(metodo, ruta, strings.NewReader(cuerpo))
	if metodo == "POST" {
		q.Header.Set("Content-Type", "application/json")
	}
	w := httptest.NewRecorder()
	h.ServeHTTP(w, q)
	return w
}

func orden[D any](t *testing.T, s *Servidor[D], cuerpo string) {
	t.Helper()
	if w := pedir(s.Manejador(true), "POST", "/orden", cuerpo); w.Code != 200 {
		t.Fatalf("%s: %d %s", cuerpo, w.Code, w.Body.String())
	}
}

// Sin memoria: cada pedido sale del instante del reloj; las órdenes de siempre, sin renacer; las
// rutas propias del demo; y la respuesta no trae poniendose_al_dia.
func TestSinMemoria(t *testing.T) {
	m := mundo.Nuevo("prueba", hora{})
	r := taller.NuevoReloj(fijo(time.Date(2026, 8, 15, 15, 40, 0, 0, time.UTC)))
	s := Nuevo(m.En, time.UTC, r, datosDe)
	s.Ruta("GET /propia", func(w http.ResponseWriter, _ *http.Request) { _, _ = w.Write([]byte("mía")) })
	h := s.Manejador(true)
	w := pedir(h, "GET", "/estado", "")
	if w.Code != 200 || w.Header().Get("Cache-Control") != "no-store" ||
		strings.TrimSpace(w.Body.String()) != `{"datos":{"momento":"2026-08-15T15:40","cuenta":0},"reloj":{"pausado":false,"ritmo":1,"momento_exacto":"2026-08-15T15:40:00.000","instante_ms":1786808400000}}` {
		t.Fatalf("estado: %d %v %s", w.Code, w.Header(), w.Body)
	}
	orden(t, s, `{"orden":"ir_a","momento":"2026-09-07"}`)
	if b := pedir(h, "GET", "/estado", "").Body.String(); !strings.Contains(b, `"momento":"2026-09-07T00:00"`) {
		t.Fatalf("ir_a: %s", b)
	}
	if w := pedir(h, "POST", "/orden", `{"orden":"renacer"}`); w.Code != 400 || !strings.Contains(w.Body.String(), "pausar, seguir, ritmo, ir_a\"") {
		t.Fatalf("renacer sin memoria: %d %s", w.Code, w.Body)
	}
	if w := pedir(h, "GET", "/propia", ""); w.Code != 200 || w.Body.String() != "mía" {
		t.Fatalf("ruta propia: %d %s", w.Code, w.Body)
	}
	for _, ruta := range []string{"/orden", "/otra"} {
		if w := pedir(s.Manejador(false), "POST", ruta, `{"orden":"pausar"}`); w.Code != http.StatusNotFound {
			t.Errorf("sin órdenes, POST %s da %d", ruta, w.Code)
		}
	}
	// Las de un mundo con memoria no hacen nada.
	s.Empezar()
	s.Congelar()
	s.Descongelar()
	s.Renacer(0)
	s.Cerrar()
	if _, err := s.Memoria(); err == nil {
		t.Fatal("un mundo sin memoria dio memoria")
	}
}

// El flujo empuja enseguida y otra vez después de una orden.
func TestFlujo(t *testing.T) {
	s, _ := armado(t, nil, fijo(time.Date(2026, 1, 10, 3, 0, 0, 0, time.UTC)))
	srv := httptest.NewServer(s.Manejador(true))
	defer srv.Close()
	if res, err := http.Get(srv.URL + "/flujo?cada=50"); err != nil || res.StatusCode != 400 {
		t.Fatalf("cada=50: %v %v", res, err)
	}
	res, err := http.Get(srv.URL + "/flujo?cada=60000")
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	if res.Header.Get("Content-Type") != "text/event-stream" {
		t.Fatalf("tipo %s", res.Header.Get("Content-Type"))
	}
	lee := bufio.NewReader(res.Body)
	linea, _ := lee.ReadString('\n')
	if !strings.HasPrefix(linea, `data: {"datos":`) || !strings.Contains(linea, `"poniendose_al_dia":false`) {
		t.Fatalf("primera: %q", linea)
	}
	_, _ = lee.ReadString('\n')
	orden(t, s, `{"orden":"pausar"}`)
	if linea, _ := lee.ReadString('\n'); !strings.Contains(linea, `"pausado":true`) {
		t.Fatalf("después de pausar: %q", linea)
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
	for _, mala := range []string{`{`, `{"memoria":{"valores":{"x":"y"}}}`, `{"memoria":{}}`, `{"otra":1}`,
		`{"nacimiento":"otro","memoria":{}}`} {
		if _, err := Arrancar(vivoNuevo(t), "2026-01-01", []byte(mala), taller.NuevoReloj(nil), true); err == nil {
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
	limite := time.Date(2026, 2, 2, 0, 0, 0, 0, time.UTC).UnixMilli()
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

// Si el dueño entra en pánico, el mundo contesta 503 con su nombre y no guarda más; nada más se
// cae.
func TestPanicoDelDueno(t *testing.T) {
	s, _ := armado(t, nil, fijo(time.Date(2026, 1, 10, 3, 0, 0, 0, time.UTC)))
	guardados := 0
	s.Guardar = func([]byte) { guardados++ }
	s.mu.Lock()
	s.vivo = nil // el próximo paso entra en pánico
	s.mu.Unlock()
	s.Empezar()
	<-s.parado
	w := pedir(s.Manejador(true), "GET", "/estado", "")
	if w.Code != http.StatusServiceUnavailable || !strings.Contains(w.Body.String(), "el mundo de prueba se cayó y no guarda más su memoria") {
		t.Fatalf("después del pánico, estado da %d %s", w.Code, w.Body)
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
	if w := pedir(s.Manejador(true), "POST", "/orden", `{"orden":"renacer"}`); w.Code != http.StatusServiceUnavailable {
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

// El dueño guarda cada GuardarCada del mundo, y al cerrar.
func TestGuardaCadaTanto(t *testing.T) {
	s, r := armado(t, nil, fijo(time.Date(2026, 1, 10, 3, 0, 0, 0, time.UTC)))
	guardados := 0
	s.Guardar = func([]byte) { guardados++ }
	r.IrA(s.vivo.Instante() + GuardarCada.Milliseconds() - pasoMs)
	s.vuelta()
	if guardados != 0 {
		t.Fatalf("guardó antes de tiempo: %d", guardados)
	}
	r.IrA(s.vivo.Instante() + pasoMs)
	s.vuelta()
	if guardados != 1 {
		t.Fatalf("a los %v no guardó: %d", GuardarCada, guardados)
	}
	s.Cerrar()
	if guardados != 2 {
		t.Fatalf("al cerrar no guardó: %d", guardados)
	}
}

// a-0015: la memoria guarda su nacimiento. Con otro nacimiento en la configuración, el mundo
// renace en el instante del reloj y lo dice; con el mismo, sigue; una memoria sin nacimiento (de
// antes de a-0015) se toma como si tuviera el de la configuración.
func TestNacimiento(t *testing.T) {
	ahora := time.Date(2026, 1, 10, 3, 0, 0, 0, time.UTC)
	s, _ := armado(t, nil, fijo(ahora))
	orden(t, s, `{"orden":"pausar"}`)
	orden(t, s, `{"orden":"ir_a","momento":"2026-01-12T12:00"}`)
	for s.vuelta() {
	}
	vivido := s.vivo.Instante()
	mem, err := s.Memoria()
	if err != nil {
		t.Fatal(err)
	}
	a, err := LeerArchivo(mem)
	if err != nil {
		t.Fatal(err)
	}
	if a.Nacimiento != "2026-01-01" {
		t.Fatalf("la memoria guarda el nacimiento %q", a.Nacimiento)
	}
	con := func(nac string) []byte {
		t.Helper()
		b := a
		b.Nacimiento = nac
		out, err := json.Marshal(b)
		if err != nil {
			t.Fatal(err)
		}
		return out
	}
	arrancar := func(b []byte) (*Servidor[datos], *taller.Reloj, []string) {
		t.Helper()
		r := taller.NuevoReloj(fijo(ahora.Add(time.Hour)))
		v := vivoNuevo(t)
		avisos, err := Arrancar(v, "2026-01-01", b, r, true)
		if err != nil {
			t.Fatal(err)
		}
		return ConMemoria(v, time.UTC, r, datosDe, Opciones{Nombre: "el mundo de prueba", Nacimiento: "2026-01-01", Local: true}), r, avisos
	}

	// El mismo: sigue.
	if s2, _, avisos := arrancar(con(a.Nacimiento)); s2.vivo.Instante() != vivido || len(avisos) != 0 {
		t.Fatalf("con el mismo nacimiento no siguió: %d (%v)", s2.vivo.Instante()-vivido, avisos)
	}
	// Sin nacimiento: sigue, y al guardar ya lleva el de la configuración.
	s2, _, avisos := arrancar(con(""))
	if s2.vivo.Instante() != vivido || len(avisos) != 0 {
		t.Fatalf("sin nacimiento no siguió: %d (%v)", s2.vivo.Instante()-vivido, avisos)
	}
	if b, _ := s2.Memoria(); !bytes.Equal(b, mem) {
		t.Fatal("sin nacimiento, la memoria que sigue no es la misma")
	}

	// Otro: renace en el instante del reloj, que en local sigue como estaba, y lo dice.
	s3, r3, avisos := arrancar(con("otro"))
	inst, ritmo, pausado := r3.Estado()
	if s3.vivo.Instante() != inst || len(avisos) != 1 || !strings.Contains(avisos[0], "renace") {
		t.Fatalf("con otro nacimiento no renació: %d, %d, %v", s3.vivo.Instante(), inst, avisos)
	}
	if a.Reloj == nil || inst != a.Reloj.Instante || ritmo != a.Reloj.Ritmo || pausado != a.Reloj.Pausado {
		t.Fatalf("al renacer, el reloj de local no siguió como estaba")
	}
	// Renacer así es lo mismo que nacer en ese instante.
	fresco := vivoNuevo(t)
	fresco.Nacer(inst)
	if !reflect.DeepEqual(s3.vivo.Memoria(), fresco.Memoria()) {
		t.Fatal("renacer por el nacimiento no es lo mismo que nacer ahí")
	}
	// Y lo que guarda lleva el nacimiento de la configuración.
	b, _ := s3.Memoria()
	if a3, _ := LeerArchivo(b); a3.Nacimiento != "2026-01-01" {
		t.Fatalf("después de renacer guarda el nacimiento %q", a3.Nacimiento)
	}
}
