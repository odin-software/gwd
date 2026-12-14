package servidor

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"gwd/motor/armar"
	"gwd/motor/clima"
	"gwd/motor/comun"
	"gwd/motor/mundo"
	"gwd/motor/servir"
	"gwd/motor/tiempo"
)

// contrato pone el contrato del Demo 1 (contrato/datos.json) en un mundo.
func contrato(t *testing.T, m *mundo.Mundo) *servir.Lectura {
	t.Helper()
	b, err := mundo.LeerDe(nil, "../../contrato/datos.json")
	if err != nil {
		t.Fatal(err)
	}
	c, err := servir.LeerContrato(b)
	if err != nil {
		t.Fatal(err)
	}
	l, err := c.Para(&armar.Mundo{Mundo: m})
	if err != nil {
		t.Fatal(err)
	}
	return l
}

// respuesta es lo que dan /estado y /orden, con lo que miran estas pruebas.
type respuesta struct {
	Datos struct {
		Momento string `json:"momento"`
	} `json:"datos"`
	Reloj servir.RelojJSON `json:"reloj"`
}

// inventado arma el mundo inventado con un charco, los mundos de prueba del motor.
func inventado(t *testing.T) *mundo.Mundo {
	t.Helper()
	m, err := armar.Armar(nil, "../../../../motor/config/pruebas", armar.Demo{Mundo: "inventado.json",
		Sistemas: []armar.Pieza{{Sistema: "tiempo"}, {Sistema: "clima"}, {Sistema: "mojarse", Config: "charco.json"}}})
	if err != nil {
		t.Fatal(err)
	}
	return m.Mundo
}

// banco arma un servidor con el mundo inventado y un reloj que solo avanza cuando el test lo
// mueve.
type banco struct {
	t     *testing.T
	ahora time.Time
	srv   *Servidor
	h     http.Handler
}

func nuevoBanco(t *testing.T) *banco {
	t.Helper()
	m := inventado(t)
	b := &banco{t: t, ahora: time.Date(2026, 8, 15, 18, 0, 0, 0, time.UTC)}
	r := NuevoReloj(func() time.Time { return b.ahora })
	srv, err := Nuevo(m, contrato(t, m), r)
	if err != nil {
		t.Fatal(err)
	}
	b.srv = srv
	b.h = b.srv.Manejador(true)
	return b
}

// pedir hace una petición con Host 127.0.0.1:8124 salvo que se cambie en arreglar.
func (b *banco) pedir(metodo, ruta, cuerpo string, arreglar func(*http.Request)) *httptest.ResponseRecorder {
	r := httptest.NewRequest(metodo, ruta, strings.NewReader(cuerpo))
	r.Host = "127.0.0.1:8124"
	if cuerpo != "" {
		r.Header.Set("Content-Type", "application/json")
	}
	if arreglar != nil {
		arreglar(r)
	}
	w := httptest.NewRecorder()
	b.h.ServeHTTP(w, r)
	return w
}

func (b *banco) orden(cuerpo string) respuesta {
	b.t.Helper()
	w := b.pedir("POST", "/orden", cuerpo, nil)
	if w.Code != http.StatusOK {
		b.t.Fatalf("orden %s: %d %s", cuerpo, w.Code, w.Body)
	}
	var r respuesta
	if err := json.Unmarshal(w.Body.Bytes(), &r); err != nil {
		b.t.Fatal(err)
	}
	return r
}

func TestOrdenesDelReloj(t *testing.T) {
	b := nuevoBanco(t)
	r := b.orden(`{"orden":"ir_a","momento":"2026-08-15T15:40"}`)
	if r.Datos.Momento != "2026-08-15T15:40" {
		t.Fatalf("ir_a dejó %s", r.Datos.Momento)
	}
	inicio := r.Reloj.InstanteMs

	b.ahora = b.ahora.Add(time.Minute)
	if r = b.orden(`{"orden":"pausar"}`); !r.Reloj.Pausado || r.Reloj.InstanteMs != inicio+60_000 {
		t.Fatalf("pausar: %+v (esperaba %d)", r.Reloj, inicio+60_000)
	}
	b.ahora = b.ahora.Add(time.Hour)
	if r = b.orden(`{"orden":"ritmo","valor":60}`); r.Reloj.InstanteMs != inicio+60_000 || r.Reloj.Ritmo != 60 {
		t.Fatalf("en pausa el reloj no debe moverse: %+v", r.Reloj)
	}
	r = b.orden(`{"orden":"seguir"}`)
	b.ahora = b.ahora.Add(time.Minute) // a ritmo 60, una hora del mundo
	w := b.pedir("GET", "/estado", "", nil)
	if err := json.Unmarshal(w.Body.Bytes(), &r); err != nil {
		t.Fatal(err)
	}
	if r.Reloj.Pausado || r.Reloj.InstanteMs != inicio+60_000+3_600_000 {
		t.Fatalf("seguir a ritmo 60: %+v", r.Reloj)
	}
	if r.Datos.Momento != "2026-08-15T16:41" {
		t.Fatalf("momento %s", r.Datos.Momento)
	}
}

func TestOrdenesMalas(t *testing.T) {
	casos := []struct {
		nombre, cuerpo string
		arreglar       func(*http.Request)
		codigo         int
	}{
		{"sin tipo", `{"orden":"pausar"}`, func(r *http.Request) { r.Header.Del("Content-Type") }, 415},
		{"texto plano", `{"orden":"pausar"}`, func(r *http.Request) { r.Header.Set("Content-Type", "text/plain") }, 415},
		{"formulario", `orden=pausar`, func(r *http.Request) { r.Header.Set("Content-Type", "application/x-www-form-urlencoded") }, 415},
		{"basura detrás", `{"orden":"pausar"} xyz`, nil, 400},
		{"dos órdenes", `{"orden":"pausar"}{"orden":"seguir"}`, nil, 400},
		{"campo de más", `{"orden":"pausar","x":1}`, nil, 400},
		{"orden que no hay", `{"orden":"volar"}`, nil, 400},
		{"ritmo cero", `{"orden":"ritmo","valor":0}`, nil, 400},
		{"ritmo enorme", `{"orden":"ritmo","valor":1e9}`, nil, 400},
		{"fecha mala", `{"orden":"ir_a","momento":"mañana"}`, nil, 400},
		{"JSON roto", `{"orden":`, nil, 400},
		{"demasiado grande", `{"orden":"` + strings.Repeat("a", 5000) + `"}`, nil, 400},
	}
	b := nuevoBanco(t)
	antes := b.orden(`{"orden":"pausar"}`).Reloj
	for _, c := range casos {
		w := b.pedir("POST", "/orden", c.cuerpo, c.arreglar)
		if w.Code != c.codigo {
			t.Errorf("%s: código %d, esperaba %d (%s)", c.nombre, w.Code, c.codigo, w.Body)
		}
	}
	// Ninguna orden mala movió el reloj.
	var r respuesta
	_ = json.Unmarshal(b.pedir("GET", "/estado", "", nil).Body.Bytes(), &r)
	if r.Reloj != antes {
		t.Errorf("una orden mala cambió el reloj: %+v → %+v", antes, r.Reloj)
	}
	// Con charset también vale.
	w := b.pedir("POST", "/orden", `{"orden":"seguir"}`, func(r *http.Request) {
		r.Header.Set("Content-Type", "application/json; charset=utf-8")
	})
	if w.Code != 200 {
		t.Errorf("JSON con charset: %d %s", w.Code, w.Body)
	}
}

// Sin conOrden (gwd sin -local) /orden no existe: 404, no 403.
func TestSinOrden(t *testing.T) {
	m := inventado(t)
	srv, err := Nuevo(m, contrato(t, m), NuevoReloj(time.Now))
	if err != nil {
		t.Fatal(err)
	}
	h := srv.Manejador(false)
	for _, metodo := range []string{"POST", "OPTIONS"} {
		r := httptest.NewRequest(metodo, "/orden", strings.NewReader(`{"orden":"pausar"}`))
		r.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		if w.Code != http.StatusNotFound {
			t.Errorf("%s /orden sin -local: %d", metodo, w.Code)
		}
	}
}

func TestFlujoCadaMalo(t *testing.T) {
	b := nuevoBanco(t)
	for _, c := range []string{"abc", "99", "60001", "-5"} {
		if w := b.pedir("GET", "/flujo?cada="+c, "", nil); w.Code != 400 {
			t.Errorf("cada=%s: %d", c, w.Code)
		}
	}
}

func TestFlujoEmpuja(t *testing.T) {
	b := nuevoBanco(t)
	s := httptest.NewServer(b.h)
	defer s.Close()
	req, _ := http.NewRequest("GET", s.URL+"/flujo?cada=100", nil)
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	if res.Header.Get("Content-Type") != "text/event-stream" {
		t.Fatalf("tipo %s", res.Header.Get("Content-Type"))
	}
	buf := make([]byte, 6)
	if _, err := res.Body.Read(buf); err != nil || string(buf) != "data: " {
		t.Fatalf("primer evento: %q %v", buf, err)
	}
}

func TestDiaComoElDeEjemplo(t *testing.T) {
	b := nuevoBanco(t)
	malos := []string{"", "?fecha=ayer", "?fecha=2026-13-01", "?fecha=2026-08-15&paso=0",
		"?fecha=2026-08-15&paso=61", "?fecha=2026-08-15&paso=x"}
	for _, ruta := range []string{"/dia", "/dia-cerca"} {
		for _, q := range malos {
			if w := b.pedir("GET", ruta+q, "", nil); w.Code != 400 {
				t.Errorf("%s%s: %d", ruta, q, w.Code)
			}
		}
	}

	w := b.pedir("GET", "/dia?fecha=2026-08-15&paso=30", "", nil)
	if w.Code != 200 || !strings.HasPrefix(w.Header().Get("Content-Type"), "text/csv") {
		t.Fatalf("/dia: %d %s", w.Code, w.Header().Get("Content-Type"))
	}
	filas := strings.Split(strings.TrimSuffix(w.Body.String(), "\n"), "\n")
	if filas[0] != "momento,sol_altura,sol_rumbo,luna_altura,luna_rumbo,luna_iluminada,lluvia,nubes,temperatura,viento_fuerza,viento_rumbo,mojado" {
		t.Fatalf("encabezado %q", filas[0])
	}
	if len(filas) != 1+48 {
		t.Fatalf("%d filas, esperaba 48", len(filas)-1)
	}
	if !strings.HasPrefix(filas[1], "2026-08-15T00:00,") || !strings.HasPrefix(filas[48], "2026-08-15T23:30,") {
		t.Fatalf("primera %q, última %q", filas[1], filas[48])
	}
	for _, f := range filas[1:] {
		if n := strings.Count(f, ","); n != 11 {
			t.Fatalf("fila con %d comas: %q", n, f)
		}
		// La luna (contrato v4): altura de -90 a 90, rumbo de 0 a menos de 360, iluminada de 0 a 1.
		c := strings.Split(f, ",")
		var alt, rumbo, ilum float64
		if _, err := fmt.Sscan(c[3]+" "+c[4]+" "+c[5], &alt, &rumbo, &ilum); err != nil ||
			alt < -90 || alt > 90 || rumbo < 0 || rumbo >= 360 || ilum < 0 || ilum > 1 {
			t.Fatalf("luna fuera del contrato: %q", f)
		}
	}

	w = b.pedir("GET", "/dia-cerca?fecha=2026-08-15&paso=10", "", nil)
	if w.Code != 200 {
		t.Fatalf("/dia-cerca: %d", w.Code)
	}
	filas = strings.Split(strings.TrimSuffix(w.Body.String(), "\n"), "\n")
	if filas[0] != "momento,rumbo,distancia,fuerza" {
		t.Fatalf("encabezado %q", filas[0])
	}
	for _, f := range filas[1:] {
		if n := strings.Count(f, ","); n != 3 || !strings.HasPrefix(f, "2026-08-15T") {
			t.Fatalf("fila %q", f)
		}
	}
}

func TestLluviaCercaRedondeadaSigueEnElContrato(t *testing.T) {
	p := comun.Nueva(0)
	p.Listas["lluvia_cerca"] = []comun.Elemento{
		{"rumbo": 359.97, "distancia": 5, "fuerza": 0.5},    // rumbo 360.0 → 0
		{"rumbo": 10, "distancia": 0.004, "fuerza": 0.5},    // distancia 0.00 → fuera
		{"rumbo": 10, "distancia": 3, "fuerza": 0.0049},     // fuerza 0.00 → fuera
		{"rumbo": 123.44, "distancia": 29.996, "fuerza": 1}, // se queda
	}
	lc := contrato(t, inventado(t)).Datos(p).Lista("lluvia_cerca")
	if len(lc) != 2 {
		t.Fatalf("quedaron %d: %+v", len(lc), lc)
	}
	if lc[0].Numero("rumbo") != 0 || lc[1].Numero("rumbo") != 123.4 || lc[1].Numero("distancia") != 30 || lc[1].Numero("fuerza") != 1 {
		t.Fatalf("%+v", lc)
	}
}

// rayos (contrato del Demo 2) va en el JSON solo si el mundo lo deja, con su nombre.
func TestRayosSoloSiElMundoLosTrae(t *testing.T) {
	p := comun.Nueva(0)
	l := contrato(t, inventado(t))
	j, _ := json.Marshal(l.Datos(p))
	if strings.Contains(string(j), "rayos") {
		t.Fatalf("sin rayos en la pizarra, el JSON los trae: %s", j)
	}
	for v, nombre := range map[float64]string{0: "no", 1: "lejos", 2: "cerca"} {
		p.Valores["rayos"] = v
		j, _ := json.Marshal(l.Datos(p))
		if !strings.Contains(string(j), `"rayos":"`+nombre+`"`) {
			t.Fatalf("rayos %v: %s", v, j)
		}
	}
}

// Con un mundo que trae rayos, /dia agrega la columna rayos al final. Tucson vive en el Demo 2
// (A-0002): aquí es Santo Domingo con rayos en todos los aguaceros, armado en la prueba.
func TestDiaConRayos(t *testing.T) {
	var cfg mundo.Config
	if err := mundo.LeerJSON("../config/santo-domingo.json", &cfg); err != nil {
		t.Fatal(err)
	}
	rayos := &clima.Rayos{CercaKm: 16, Parte: map[string]map[string]float64{}}
	for _, a := range cfg.Clima.Animos {
		rayos.Parte[a] = map[string]float64{}
		for _, e := range cfg.Clima.Epocas {
			rayos.Parte[a][e.Nombre] = 1
		}
	}
	cfg.Clima.Lluvia.Rayos = rayos
	ti, err := tiempo.Nuevo(cfg.Tiempo)
	if err != nil {
		t.Fatal(err)
	}
	c, err := clima.Nuevo(cfg.Clima, cfg.Semilla)
	if err != nil {
		t.Fatal(err)
	}
	m := mundo.Nuevo(cfg.Nombre, ti, c)
	m.Tiempo, m.Clima = ti, c
	srv, err := Nuevo(m, contrato(t, m), NuevoReloj(time.Now))
	if err != nil {
		t.Fatal(err)
	}
	r := httptest.NewRequest("GET", "/dia?fecha=2026-07-20&paso=60", nil)
	r.Host = "127.0.0.1:8124"
	w := httptest.NewRecorder()
	srv.Manejador(false).ServeHTTP(w, r)
	filas := strings.Split(strings.TrimSuffix(w.Body.String(), "\n"), "\n")
	if w.Code != 200 || !strings.HasSuffix(filas[0], ",mojado,rayos") || len(filas) != 25 {
		t.Fatalf("%d, encabezado %q, %d filas", w.Code, filas[0], len(filas))
	}
	for _, f := range filas[1:] {
		c := strings.Split(f, ",")
		if r := c[len(c)-1]; len(c) != 13 || (r != "no" && r != "lejos" && r != "cerca") {
			t.Fatalf("fila %q", f)
		}
	}
}

// Un mundo sin tiempo no arma servidor: da error, no un nil más tarde. Tampoco se le pone el
// contrato, que lee el momento.
func TestSinTiempo(t *testing.T) {
	sin := mundo.Nuevo("sin tiempo")
	if _, err := Nuevo(sin, contrato(t, inventado(t)), NuevoReloj(time.Now)); err == nil {
		t.Error("sin tiempo, Nuevo no dio error")
	}
	b, err := mundo.LeerDe(nil, "../../contrato/datos.json")
	if err != nil {
		t.Fatal(err)
	}
	c, err := servir.LeerContrato(b)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := c.Para(&armar.Mundo{Mundo: sin}); err == nil {
		t.Error("sin tiempo, el contrato no dio error")
	}
}
